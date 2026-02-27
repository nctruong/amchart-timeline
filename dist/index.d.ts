export interface VesselJob {
    id: number | string;
    text: string;
    start: string | Date;
    end: string | Date;
    job_id?: string;
    [key: string]: any;
}
export interface RenderAMChartOptions {
    elementId: string;
    vessels: string[];
    data: VesselJob[];
    scrollbar?: boolean;
    mappingKey?: string;
    rowHeight?: number;
}
export default class RenderAMChart {
    private elementId;
    private vessels;
    private rawData;
    private scrollbar;
    private mappingKey;
    private rowHeight;
    private chart?;
    private rowColor;
    private parsedData;
    constructor(options: RenderAMChartOptions);
    render(): void;
    destroy(): void;
    updateData(data: VesselJob[]): void;
    private initChart;
    private setRowColor;
    private setYaxis;
    private setXaxis;
    private parseData;
    private setSeries;
}
