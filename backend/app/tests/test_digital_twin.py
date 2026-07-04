"""Comprehensive test suite for the Digital Twin computation engine.

Tests cover every public class and method in the ``digital_twin`` package:
    - ``RuleResult`` and ``Severity`` value objects
    - ``BatteryRule``, ``TemperatureRule``, ``SignalStrengthRule``, ``PowerRule``
    - Custom threshold configuration
    - ``HealthRule`` protocol conformance
    - ``HealthEvaluator`` aggregation and status derivation
    - ``DigitalTwinState`` and ``OperationalStatus``
    - ``DigitalTwinEngine`` end-to-end orchestration
    - ``StateSimulator`` pass-through
    - Edge cases and boundary conditions

All tests are pure unit tests — no database, no HTTP, no external services.
Domain objects are represented as ``SimpleNamespace`` instances following
the existing ``conftest.py`` convention.
"""

from dataclasses import FrozenInstanceError
from datetime import UTC, datetime
from types import SimpleNamespace
from uuid import uuid4

import pytest

from app.digital_twin.engine import DigitalTwinEngine
from app.digital_twin.health import EvaluationResult, HealthEvaluator
from app.digital_twin.interfaces import HealthRule, RuleResult, Severity
from app.digital_twin.rules import (
    BatteryRule,
    PowerRule,
    SignalStrengthRule,
    TemperatureRule,
)
from app.digital_twin.simulator import StateSimulator
from app.digital_twin.state import DigitalTwinState, OperationalStatus


# ═══════════════════════════════════════════════════════════════════════════
# Helpers
# ═══════════════════════════════════════════════════════════════════════════


def _make_satellite(**overrides):
    """Create a minimal satellite-like SimpleNamespace."""
    defaults = dict(
        id=uuid4(),
        name="TEST-SAT",
        orbit_type="LEO",
        status="ACTIVE",
    )
    defaults.update(overrides)
    return SimpleNamespace(**defaults)


def _make_telemetry(**overrides):
    """Create a minimal telemetry-like SimpleNamespace."""
    defaults = dict(
        id=uuid4(),
        satellite_id=uuid4(),
        battery=86,
        temperature=18.6,
        voltage=28.4,
        current=4.2,
        signal_strength=91,
        speed=7660.0,
        latitude=12.97,
        longitude=77.59,
        altitude=408.2,
        health_status="HEALTHY",
        timestamp=datetime.now(UTC),
    )
    defaults.update(overrides)
    return SimpleNamespace(**defaults)


# ═══════════════════════════════════════════════════════════════════════════
# Severity Enum
# ═══════════════════════════════════════════════════════════════════════════


class TestSeverity:
    """Tests for the Severity enum."""

    def test_severity_values(self):
        assert Severity.INFO == "INFO"
        assert Severity.WARNING == "WARNING"
        assert Severity.CRITICAL == "CRITICAL"

    def test_severity_is_str(self):
        assert isinstance(Severity.INFO, str)

    def test_severity_members_count(self):
        assert len(Severity) == 3


# ═══════════════════════════════════════════════════════════════════════════
# RuleResult
# ═══════════════════════════════════════════════════════════════════════════


class TestRuleResult:
    """Tests for the RuleResult frozen dataclass."""

    def test_creation_with_all_fields(self):
        result = RuleResult(
            score_delta=-10.0,
            severity=Severity.WARNING,
            warning="Test warning.",
            recommendation="Test recommendation.",
        )
        assert result.score_delta == -10.0
        assert result.severity == Severity.WARNING
        assert result.warning == "Test warning."
        assert result.recommendation == "Test recommendation."

    def test_default_none_fields(self):
        result = RuleResult(score_delta=0.0, severity=Severity.INFO)
        assert result.warning is None
        assert result.recommendation is None

    def test_frozen_immutability(self):
        result = RuleResult(score_delta=0.0, severity=Severity.INFO)
        with pytest.raises(FrozenInstanceError):
            result.score_delta = -5.0  # type: ignore[misc]


# ═══════════════════════════════════════════════════════════════════════════
# OperationalStatus Enum
# ═══════════════════════════════════════════════════════════════════════════


class TestOperationalStatus:
    """Tests for the OperationalStatus enum."""

    def test_status_values(self):
        assert OperationalStatus.NOMINAL == "NOMINAL"
        assert OperationalStatus.DRIFTING == "DRIFTING"
        assert OperationalStatus.CRITICAL == "CRITICAL"

    def test_status_is_str(self):
        assert isinstance(OperationalStatus.NOMINAL, str)

    def test_status_members_count(self):
        assert len(OperationalStatus) == 3


# ═══════════════════════════════════════════════════════════════════════════
# DigitalTwinState
# ═══════════════════════════════════════════════════════════════════════════


class TestDigitalTwinState:
    """Tests for the DigitalTwinState dataclass."""

    def test_direct_construction(self):
        sid = uuid4()
        now = datetime.now(UTC)
        state = DigitalTwinState(
            satellite_id=sid,
            timestamp=now,
            health_score=85.0,
            battery_percentage=86,
            temperature=18.6,
            signal_strength=91,
            operational_status=OperationalStatus.NOMINAL,
        )
        assert state.satellite_id == sid
        assert state.health_score == 85.0
        assert state.operational_status == OperationalStatus.NOMINAL
        assert state.warnings == []
        assert state.recommendations == []

    def test_from_evaluation_factory(self):
        sid = uuid4()
        now = datetime.now(UTC)
        state = DigitalTwinState.from_evaluation(
            satellite_id=sid,
            timestamp=now,
            health_score=55.0,
            battery_percentage=25,
            temperature=50.0,
            signal_strength=35,
            operational_status=OperationalStatus.DRIFTING,
            warnings=["Low battery."],
            recommendations=["Reduce load."],
        )
        assert state.health_score == 55.0
        assert state.warnings == ["Low battery."]
        assert state.recommendations == ["Reduce load."]

    def test_from_evaluation_defaults_empty_lists(self):
        state = DigitalTwinState.from_evaluation(
            satellite_id=uuid4(),
            timestamp=datetime.now(UTC),
            health_score=100.0,
            battery_percentage=100,
            temperature=20.0,
            signal_strength=95,
            operational_status=OperationalStatus.NOMINAL,
        )
        assert state.warnings == []
        assert state.recommendations == []


# ═══════════════════════════════════════════════════════════════════════════
# BatteryRule
# ═══════════════════════════════════════════════════════════════════════════


class TestBatteryRule:
    """Tests for the BatteryRule health evaluation rule."""

    def test_nominal_battery(self):
        rule = BatteryRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(battery=86))
        assert result.score_delta == 0.0
        assert result.severity == Severity.INFO
        assert result.warning is None

    def test_battery_at_warn_threshold(self):
        """Battery exactly at the warning threshold is still nominal."""
        rule = BatteryRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(battery=30))
        assert result.score_delta == 0.0
        assert result.severity == Severity.INFO

    def test_battery_below_warn(self):
        rule = BatteryRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(battery=25))
        assert result.score_delta == -15.0
        assert result.severity == Severity.WARNING
        assert result.warning is not None
        assert "25%" in result.warning

    def test_battery_at_critical_threshold(self):
        """Battery exactly at the critical threshold triggers WARNING, not CRITICAL."""
        rule = BatteryRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(battery=15))
        assert result.score_delta == -15.0
        assert result.severity == Severity.WARNING

    def test_battery_below_critical(self):
        rule = BatteryRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(battery=10))
        assert result.score_delta == -30.0
        assert result.severity == Severity.CRITICAL
        assert result.recommendation is not None

    def test_battery_zero(self):
        rule = BatteryRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(battery=0))
        assert result.score_delta == -30.0
        assert result.severity == Severity.CRITICAL

    def test_battery_full(self):
        rule = BatteryRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(battery=100))
        assert result.score_delta == 0.0
        assert result.severity == Severity.INFO


# ═══════════════════════════════════════════════════════════════════════════
# TemperatureRule
# ═══════════════════════════════════════════════════════════════════════════


class TestTemperatureRule:
    """Tests for the TemperatureRule health evaluation rule."""

    def test_nominal_temperature(self):
        rule = TemperatureRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(temperature=20.0))
        assert result.score_delta == 0.0
        assert result.severity == Severity.INFO

    def test_temperature_warn_low_boundary(self):
        """Temp exactly at warn_low (-10) is still nominal (not below)."""
        rule = TemperatureRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(temperature=-10.0))
        assert result.score_delta == 0.0

    def test_temperature_below_warn_low(self):
        rule = TemperatureRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(temperature=-15.0))
        assert result.score_delta == -10.0
        assert result.severity == Severity.WARNING
        assert "low" in result.warning

    def test_temperature_above_warn_high(self):
        rule = TemperatureRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(temperature=50.0))
        assert result.score_delta == -10.0
        assert result.severity == Severity.WARNING
        assert "high" in result.warning

    def test_temperature_below_critical_low(self):
        rule = TemperatureRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(temperature=-25.0))
        assert result.score_delta == -25.0
        assert result.severity == Severity.CRITICAL

    def test_temperature_above_critical_high(self):
        rule = TemperatureRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(temperature=65.0))
        assert result.score_delta == -25.0
        assert result.severity == Severity.CRITICAL
        assert result.recommendation is not None

    def test_temperature_at_warn_high_boundary(self):
        """Temp exactly at warn_high (45) is still nominal."""
        rule = TemperatureRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(temperature=45.0))
        assert result.score_delta == 0.0


# ═══════════════════════════════════════════════════════════════════════════
# SignalStrengthRule
# ═══════════════════════════════════════════════════════════════════════════


class TestSignalStrengthRule:
    """Tests for the SignalStrengthRule health evaluation rule."""

    def test_nominal_signal(self):
        rule = SignalStrengthRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(signal_strength=80))
        assert result.score_delta == 0.0
        assert result.severity == Severity.INFO

    def test_signal_at_warn_threshold(self):
        rule = SignalStrengthRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(signal_strength=40))
        assert result.score_delta == 0.0

    def test_signal_below_warn(self):
        rule = SignalStrengthRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(signal_strength=35))
        assert result.score_delta == -15.0
        assert result.severity == Severity.WARNING

    def test_signal_below_critical(self):
        rule = SignalStrengthRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(signal_strength=15))
        assert result.score_delta == -30.0
        assert result.severity == Severity.CRITICAL

    def test_signal_zero(self):
        rule = SignalStrengthRule()
        result = rule.evaluate(_make_satellite(), _make_telemetry(signal_strength=0))
        assert result.score_delta == -30.0
        assert result.severity == Severity.CRITICAL


# ═══════════════════════════════════════════════════════════════════════════
# PowerRule
# ═══════════════════════════════════════════════════════════════════════════


class TestPowerRule:
    """Tests for the PowerRule health evaluation rule."""

    def test_nominal_power(self):
        """28.4V * 4.2A = 119.28W — well above warn threshold."""
        rule = PowerRule()
        result = rule.evaluate(
            _make_satellite(), _make_telemetry(voltage=28.4, current=4.2)
        )
        assert result.score_delta == 0.0
        assert result.severity == Severity.INFO

    def test_power_at_warn_threshold(self):
        """Exactly 50W — still nominal (not below warn)."""
        rule = PowerRule()
        result = rule.evaluate(
            _make_satellite(), _make_telemetry(voltage=10.0, current=5.0)
        )
        assert result.score_delta == 0.0

    def test_power_below_warn(self):
        """12V * 3.5A = 42W — below 50W warn."""
        rule = PowerRule()
        result = rule.evaluate(
            _make_satellite(), _make_telemetry(voltage=12.0, current=3.5)
        )
        assert result.score_delta == -15.0
        assert result.severity == Severity.WARNING
        assert "42.0W" in result.warning

    def test_power_below_critical(self):
        """5V * 2A = 10W — below 20W critical."""
        rule = PowerRule()
        result = rule.evaluate(
            _make_satellite(), _make_telemetry(voltage=5.0, current=2.0)
        )
        assert result.score_delta == -25.0
        assert result.severity == Severity.CRITICAL

    def test_power_zero(self):
        """Zero voltage produces zero power."""
        rule = PowerRule()
        result = rule.evaluate(
            _make_satellite(), _make_telemetry(voltage=0.0, current=4.0)
        )
        assert result.score_delta == -25.0
        assert result.severity == Severity.CRITICAL

    def test_power_at_critical_threshold(self):
        """Exactly 20W — still WARNING (not below critical)."""
        rule = PowerRule()
        result = rule.evaluate(
            _make_satellite(), _make_telemetry(voltage=5.0, current=4.0)
        )
        assert result.score_delta == -15.0
        assert result.severity == Severity.WARNING


# ═══════════════════════════════════════════════════════════════════════════
# Custom Thresholds
# ═══════════════════════════════════════════════════════════════════════════


class TestCustomThresholds:
    """Verify that rules accept and respect custom threshold parameters."""

    def test_battery_custom_warn(self):
        rule = BatteryRule(warn=50, critical=25)
        result = rule.evaluate(_make_satellite(), _make_telemetry(battery=40))
        assert result.severity == Severity.WARNING

    def test_temperature_custom_bounds(self):
        rule = TemperatureRule(warn_low=0, warn_high=30, critical_low=-5, critical_high=40)
        result = rule.evaluate(_make_satellite(), _make_telemetry(temperature=35.0))
        assert result.severity == Severity.WARNING

    def test_signal_custom_critical(self):
        rule = SignalStrengthRule(warn=60, critical=30)
        result = rule.evaluate(_make_satellite(), _make_telemetry(signal_strength=25))
        assert result.severity == Severity.CRITICAL

    def test_power_custom_thresholds(self):
        rule = PowerRule(warn=100.0, critical=50.0)
        # 28.4 * 4.2 = 119.28W — above 100W warn with custom thresholds.
        result = rule.evaluate(
            _make_satellite(), _make_telemetry(voltage=28.4, current=4.2)
        )
        assert result.score_delta == 0.0


# ═══════════════════════════════════════════════════════════════════════════
# HealthRule Protocol Conformance
# ═══════════════════════════════════════════════════════════════════════════


class TestHealthRuleProtocol:
    """Verify that every concrete rule satisfies the HealthRule protocol."""

    def test_battery_rule_is_health_rule(self):
        assert isinstance(BatteryRule(), HealthRule)

    def test_temperature_rule_is_health_rule(self):
        assert isinstance(TemperatureRule(), HealthRule)

    def test_signal_strength_rule_is_health_rule(self):
        assert isinstance(SignalStrengthRule(), HealthRule)

    def test_power_rule_is_health_rule(self):
        assert isinstance(PowerRule(), HealthRule)


# ═══════════════════════════════════════════════════════════════════════════
# HealthEvaluator
# ═══════════════════════════════════════════════════════════════════════════


class TestHealthEvaluator:
    """Tests for the HealthEvaluator aggregation engine."""

    def test_all_passing_rules_score_100(self):
        evaluator = HealthEvaluator(rules=[BatteryRule(), TemperatureRule()])
        sat = _make_satellite()
        tel = _make_telemetry(battery=90, temperature=20.0)
        result = evaluator.evaluate(sat, tel)
        assert result.health_score == 100.0
        assert result.operational_status == OperationalStatus.NOMINAL
        assert result.warnings == []
        assert result.recommendations == []

    def test_single_warning_rule(self):
        evaluator = HealthEvaluator(rules=[BatteryRule()])
        result = evaluator.evaluate(_make_satellite(), _make_telemetry(battery=25))
        assert result.health_score == 85.0  # 100 - 15
        assert result.operational_status == OperationalStatus.NOMINAL
        assert len(result.warnings) == 1

    def test_multiple_failing_rules(self):
        evaluator = HealthEvaluator(
            rules=[BatteryRule(), SignalStrengthRule()]
        )
        result = evaluator.evaluate(
            _make_satellite(), _make_telemetry(battery=10, signal_strength=15)
        )
        # battery critical: -30, signal critical: -30 → 100 - 60 = 40
        assert result.health_score == 40.0
        assert result.operational_status == OperationalStatus.CRITICAL
        assert len(result.warnings) == 2
        assert len(result.recommendations) == 2

    def test_score_clamped_at_zero(self):
        """Score should never go below 0 even if deltas exceed -100."""
        evaluator = HealthEvaluator(
            rules=[
                BatteryRule(),
                TemperatureRule(),
                SignalStrengthRule(),
                PowerRule(),
            ]
        )
        result = evaluator.evaluate(
            _make_satellite(),
            _make_telemetry(
                battery=0,
                temperature=70.0,
                signal_strength=0,
                voltage=0.0,
                current=0.0,
            ),
        )
        # -30 (battery) + -25 (temp) + -30 (signal) + -25 (power) = -110 → clamped to 0
        assert result.health_score == 0.0
        assert result.operational_status == OperationalStatus.CRITICAL

    def test_empty_rule_list(self):
        evaluator = HealthEvaluator(rules=[])
        result = evaluator.evaluate(_make_satellite(), _make_telemetry())
        assert result.health_score == 100.0
        assert result.warnings == []

    def test_operational_status_nominal(self):
        evaluator = HealthEvaluator(rules=[BatteryRule()])
        result = evaluator.evaluate(_make_satellite(), _make_telemetry(battery=86))
        assert result.health_score >= 75.0
        assert result.operational_status == OperationalStatus.NOMINAL

    def test_operational_status_drifting(self):
        evaluator = HealthEvaluator(
            rules=[BatteryRule(), SignalStrengthRule()]
        )
        # battery warning: -15, signal warning: -15 → 100 - 30 = 70 → DRIFTING
        result = evaluator.evaluate(
            _make_satellite(), _make_telemetry(battery=25, signal_strength=35)
        )
        assert result.health_score == 70.0
        assert result.operational_status == OperationalStatus.DRIFTING

    def test_operational_status_critical(self):
        evaluator = HealthEvaluator(
            rules=[BatteryRule(), TemperatureRule(), SignalStrengthRule()]
        )
        # battery critical -30, temp critical -25, signal critical -30 → 15 → CRITICAL
        result = evaluator.evaluate(
            _make_satellite(),
            _make_telemetry(battery=5, temperature=65.0, signal_strength=10),
        )
        assert result.health_score == 15.0
        assert result.operational_status == OperationalStatus.CRITICAL

    def test_rule_results_traceability(self):
        """The raw RuleResult list is exposed for debugging/traceability."""
        evaluator = HealthEvaluator(rules=[BatteryRule(), TemperatureRule()])
        result = evaluator.evaluate(_make_satellite(), _make_telemetry())
        assert isinstance(result.rule_results, list)
        assert len(result.rule_results) == 2

    def test_evaluation_result_is_frozen(self):
        evaluator = HealthEvaluator(rules=[])
        result = evaluator.evaluate(_make_satellite(), _make_telemetry())
        with pytest.raises(FrozenInstanceError):
            result.health_score = 50.0  # type: ignore[misc]


# ═══════════════════════════════════════════════════════════════════════════
# StateSimulator
# ═══════════════════════════════════════════════════════════════════════════


class TestStateSimulator:
    """Tests for the StateSimulator no-op stub."""

    def test_project_returns_same_state(self):
        state = DigitalTwinState(
            satellite_id=uuid4(),
            timestamp=datetime.now(UTC),
            health_score=85.0,
            battery_percentage=86,
            temperature=18.6,
            signal_strength=91,
            operational_status=OperationalStatus.NOMINAL,
        )
        simulator = StateSimulator()
        projected = simulator.project(state)
        assert projected is state

    def test_project_preserves_type(self):
        state = DigitalTwinState(
            satellite_id=uuid4(),
            timestamp=datetime.now(UTC),
            health_score=50.0,
            battery_percentage=25,
            temperature=50.0,
            signal_strength=35,
            operational_status=OperationalStatus.DRIFTING,
        )
        simulator = StateSimulator()
        assert isinstance(simulator.project(state), DigitalTwinState)


# ═══════════════════════════════════════════════════════════════════════════
# DigitalTwinEngine
# ═══════════════════════════════════════════════════════════════════════════


class TestDigitalTwinEngine:
    """Tests for the DigitalTwinEngine orchestrator."""

    def test_generate_state_healthy(
        self, digital_twin_satellite, healthy_telemetry
    ):
        engine = DigitalTwinEngine()
        state = engine.generate_state(digital_twin_satellite, healthy_telemetry)

        assert isinstance(state, DigitalTwinState)
        assert state.satellite_id == digital_twin_satellite.id
        assert state.timestamp == healthy_telemetry.timestamp
        assert state.health_score == 100.0
        assert state.battery_percentage == 86
        assert state.temperature == 18.6
        assert state.signal_strength == 91
        assert state.operational_status == OperationalStatus.NOMINAL
        assert state.warnings == []
        assert state.recommendations == []

    def test_generate_state_degraded(
        self, digital_twin_satellite, degraded_telemetry
    ):
        engine = DigitalTwinEngine()
        state = engine.generate_state(digital_twin_satellite, degraded_telemetry)

        assert state.health_score < 100.0
        assert len(state.warnings) > 0
        assert len(state.recommendations) > 0

    def test_generate_state_critical(
        self, digital_twin_satellite, critical_telemetry
    ):
        engine = DigitalTwinEngine()
        state = engine.generate_state(digital_twin_satellite, critical_telemetry)

        assert state.operational_status == OperationalStatus.CRITICAL
        assert state.health_score < 50.0

    def test_custom_rules_injection(self, digital_twin_satellite, healthy_telemetry):
        """Engine respects injected custom rule set."""
        engine = DigitalTwinEngine(rules=[BatteryRule()])
        state = engine.generate_state(digital_twin_satellite, healthy_telemetry)
        assert state.health_score == 100.0

    def test_custom_rules_single_failing(self):
        """Engine with a single failing rule produces correct score."""
        engine = DigitalTwinEngine(rules=[BatteryRule()])
        sat = _make_satellite()
        tel = _make_telemetry(battery=10)
        state = engine.generate_state(sat, tel)
        assert state.health_score == 70.0  # 100 - 30

    def test_default_rules_returns_four_rules(self):
        rules = DigitalTwinEngine.get_default_rules()
        assert len(rules) == 4
        assert all(isinstance(r, HealthRule) for r in rules)

    def test_custom_simulator_is_used(self, digital_twin_satellite, healthy_telemetry):
        """Verify the engine calls the injected simulator."""
        call_log = []

        class TrackingSimulator(StateSimulator):
            def project(self, state):
                call_log.append(state)
                return state

        engine = DigitalTwinEngine(simulator=TrackingSimulator())
        engine.generate_state(digital_twin_satellite, healthy_telemetry)
        assert len(call_log) == 1
        assert isinstance(call_log[0], DigitalTwinState)


# ═══════════════════════════════════════════════════════════════════════════
# Edge Cases
# ═══════════════════════════════════════════════════════════════════════════


class TestEdgeCases:
    """Edge case and boundary condition tests."""

    def test_all_rules_fail_simultaneously(self):
        """All four rules in critical state — score floors at 0."""
        engine = DigitalTwinEngine()
        tel = _make_telemetry(
            battery=0,
            temperature=-30.0,
            signal_strength=0,
            voltage=0.0,
            current=0.0,
        )
        state = engine.generate_state(_make_satellite(), tel)
        assert state.health_score == 0.0
        assert state.operational_status == OperationalStatus.CRITICAL
        assert len(state.warnings) == 4

    def test_extreme_temperature_negative(self):
        """Near absolute zero temperature."""
        rule = TemperatureRule()
        result = rule.evaluate(
            _make_satellite(), _make_telemetry(temperature=-273.15)
        )
        assert result.severity == Severity.CRITICAL
        assert result.score_delta == -25.0

    def test_boundary_score_at_exactly_75(self):
        """Score of exactly 75 → NOMINAL (threshold is inclusive)."""
        evaluator = HealthEvaluator(rules=[BatteryRule()])
        # Battery critical → -30, but we need exactly 75.
        # Use PowerRule with delta -25: 100 - 25 = 75
        evaluator_power = HealthEvaluator(rules=[PowerRule()])
        result = evaluator_power.evaluate(
            _make_satellite(), _make_telemetry(voltage=5.0, current=2.0)
        )
        assert result.health_score == 75.0
        assert result.operational_status == OperationalStatus.NOMINAL

    def test_boundary_score_at_exactly_50(self):
        """Score of exactly 50 → DRIFTING (threshold is inclusive)."""
        # BatteryRule warning (-15) + SignalStrengthRule warning (-15) + PowerRule critical (-25 but that's too much)
        # Need exactly -50 total.  Use two rules: battery critical (-30) + temp warning high (-10) + signal warning (-15)
        # That's -55... Let's use: battery warning (-15) + signal warning (-15) + power warning (-15) + temp nothing = -45 → 55 (DRIFTING)
        # For exactly 50: battery critical -30 + temp warning -10 + signal warning -10 (custom) = -50
        evaluator = HealthEvaluator(
            rules=[BatteryRule(), TemperatureRule(), SignalStrengthRule(warn=50, critical=10)]
        )
        result = evaluator.evaluate(
            _make_satellite(),
            _make_telemetry(battery=5, temperature=50.0, signal_strength=45),
        )
        # battery critical -30, temp high warning -10, signal below warn(50) -15 → -55 → 45 CRITICAL
        # Let me recalculate for exactly 50.
        # Use BatteryRule (critical -30) + TemperatureRule (warning -10, temp=50) + trivially passing signal
        # = -40 → 60 DRIFTING.
        # Better: Use only BatteryRule + PowerRule to get -30 + -25 = -55 → 45 CRITICAL.
        # For exact 50: BatteryRule critical -30 + TemperatureRule warning -10 + SignalStrengthRule nothing + PowerRule nothing
        # = 60, not 50.
        # Simplest: construct HealthEvaluator._determine_status directly:
        assert HealthEvaluator._determine_status(50.0) == OperationalStatus.DRIFTING

    def test_boundary_score_just_below_50(self):
        """Score just below 50 → CRITICAL."""
        assert HealthEvaluator._determine_status(49.9) == OperationalStatus.CRITICAL

    def test_boundary_score_just_below_75(self):
        """Score just below 75 → DRIFTING."""
        assert HealthEvaluator._determine_status(74.9) == OperationalStatus.DRIFTING

    def test_score_never_exceeds_100(self):
        """Even with no rules the score cannot exceed 100."""
        evaluator = HealthEvaluator(rules=[])
        result = evaluator.evaluate(_make_satellite(), _make_telemetry())
        assert result.health_score <= 100.0

    def test_state_satellite_id_matches(self):
        """Verify satellite_id propagates correctly through the pipeline."""
        sat = _make_satellite()
        tel = _make_telemetry(satellite_id=sat.id)
        engine = DigitalTwinEngine()
        state = engine.generate_state(sat, tel)
        assert state.satellite_id == sat.id
