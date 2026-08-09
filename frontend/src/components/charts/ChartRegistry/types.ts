/**
 * DS-2 — ChartRegistry Types
 *
 * Describes the shape of the unified chart configuration registry.
 */

export interface ChartRegistryAxisConfig {
  readonly stroke: string;
  readonly tickFill: string;
  readonly fontFamily: string;
  readonly fontSize: number;
  readonly xAxisHeight: number;
  readonly yAxisWidth: number;
}

export interface ChartRegistryGridConfig {
  readonly stroke: string;
  readonly strokeDasharray: string;
  readonly showHorizontal: boolean;
  readonly showVertical: boolean;
}

export interface ChartRegistryTooltipConfig {
  readonly background: string;
  readonly border: string;
  readonly borderRadius: string;
  readonly textColor: string;
  readonly shadow: string;
}

export interface ChartRegistryAnimationConfig {
  readonly duration: number;
  readonly easing: string;
  readonly disableAfterMount: boolean;
}

export interface ChartRegistryChartDefaults {
  readonly defaultHeight: number;
  readonly defaultMargin: {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
  };
  readonly dotRadius: number;
  readonly activeDotRadius: number;
  readonly strokeWidth: number;
  readonly cursorStroke: string;
  readonly cursorStrokeDasharray: string;
}

export interface ChartRegistryColors {
  readonly seriesPalette: readonly string[];
  readonly nominalColor: string;
  readonly warningColor: string;
  readonly criticalColor: string;
  readonly infoColor: string;
}

export interface ChartRegistryGradients {
  readonly defaultFillOpacity: number;
}

export interface ChartRegistryConfig {
  readonly colors: ChartRegistryColors;
  readonly gradients: ChartRegistryGradients;
  readonly axis: ChartRegistryAxisConfig;
  readonly grid: ChartRegistryGridConfig;
  readonly tooltip: ChartRegistryTooltipConfig;
  readonly animation: ChartRegistryAnimationConfig;
  readonly chart: ChartRegistryChartDefaults;
}
