import moment from "moment";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import am4themes_animated from "@amcharts/amcharts4/themes/animated";

/* -------------------- */
/*       Interfaces     */
/* -------------------- */

export interface VesselJob {
    id: number | string;
    text: string; // vessel name
    start: string | Date;
    end: string | Date;
    job_id?: string;
    [key: string]: any; // allow extra tooltip fields
}

export interface RenderAMChartOptions {
    elementId: string;
    vessels: string[];
    data: VesselJob[];
    scrollbar?: boolean;
    mappingKey?: string;
    rowHeight?: number;
}

/* -------------------- */
/*     Main Class       */
/* -------------------- */

export default class RenderAMChart {
    private elementId: string;
    private vessels: string[];
    private rawData: VesselJob[];
    private scrollbar: boolean;
    private mappingKey: string;
    private rowHeight: number;

    private chart?: am4charts.XYChart;
    private rowColor: Record<string, string> = {};
    private parsedData: any[] = [];

    constructor(options: RenderAMChartOptions) {
        const {
            elementId,
            vessels,
            data,
            scrollbar = false,
            mappingKey = "name",
            rowHeight = 40
        } = options;

        if (!elementId) {
            throw new Error("elementId is required");
        }

        this.elementId = elementId;
        this.vessels = vessels;
        this.rawData = data;
        this.scrollbar = scrollbar;
        this.mappingKey = mappingKey;
        this.rowHeight = rowHeight;
    }

    /* -------------------- */
    /*       PUBLIC API     */
    /* -------------------- */

    public render(): void {
        this.setRowColor();
        this.initChart();
        this.setYaxis();
        this.setXaxis();
        this.parseData();
        this.setSeries();
    }

    public destroy(): void {
        if (this.chart) {
            this.chart.dispose();
        }
    }

    public updateData(data: VesselJob[]): void {
        this.rawData = data;
        this.parsedData = [];
        this.parseData();

        if (this.chart) {
            this.chart.data = this.parsedData;
        }
    }

    /* -------------------- */
    /*     Private Logic    */
    /* -------------------- */

    private initChart(): void {
        am4core.useTheme(am4themes_animated);

        this.chart = am4core.create(
            this.elementId,
            am4charts.XYChart
        );

        this.chart.paddingRight = 30;
        this.chart.height = this.vessels.length * this.rowHeight;

        if (this.scrollbar) {
            this.chart.scrollbarX = new am4core.Scrollbar();
            this.chart.scrollbarX.parent =
                this.chart.bottomAxesContainer;
        }
    }

    private setRowColor(): void {
        this.vessels.forEach((name, index) => {
            this.rowColor[name] =
                index % 2 === 0 ? "#4169E1" : "#40E0D0";
        });
    }

    private setYaxis(): void {
        if (!this.chart) return;

        const yAxis = this.chart.yAxes.push(
            new am4charts.CategoryAxis()
        );

        yAxis.dataFields.category = this.mappingKey;
        yAxis.renderer.inversed = true;
        yAxis.renderer.minGridDistance = 1;
        yAxis.renderer.labels.template.truncate = false;

        yAxis.data = this.vessels.map(v => ({
            [this.mappingKey]: v
        }));
    }

    private setXaxis(): void {
        if (!this.chart) return;

        const xAxis = this.chart.xAxes.push(
            new am4charts.DateAxis()
        );

        xAxis.renderer.minGridDistance = 70;
        xAxis.baseInterval = { count: 30, timeUnit: "minute" };
        xAxis.strictMinMax = true;
        xAxis.renderer.opposite = true;
    }

    private parseData(): void {
        this.rawData.forEach(job => {
            this.parsedData.push({
                name: job.text,
                fromDate: moment(job.start).format("YYYY-MM-DD HH:mm"),
                toDate: moment(job.end).format("YYYY-MM-DD HH:mm"),
                color: this.rowColor[job.text],
                ...job
            });
        });

        if (this.chart) {
            this.chart.data = this.parsedData;
        }
    }

    private setSeries(): void {
        if (!this.chart) return;

        const series = this.chart.series.push(
            new am4charts.ColumnSeries()
        );

        series.dataFields.openDateX = "fromDate";
        series.dataFields.dateX = "toDate";
        series.dataFields.categoryY = this.mappingKey;

        series.columns.template.propertyFields.fill = "color";
        series.columns.template.propertyFields.stroke = "color";
    }
}
