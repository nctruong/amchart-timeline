import moment from "moment";
import * as am4core from "@amcharts/amcharts4/core";
import * as am4charts from "@amcharts/amcharts4/charts";
import am4themes_animated from "@amcharts/amcharts4/themes/animated";
/* -------------------- */
/*     Main Class       */
/* -------------------- */
export default class RenderAMChart {
    constructor(options) {
        this.rowColor = {};
        this.parsedData = [];
        const { elementId, vessels, data, scrollbar = false, mappingKey = "name", rowHeight = 40 } = options;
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
    render() {
        this.setRowColor();
        this.initChart();
        this.setYaxis();
        this.setXaxis();
        this.parseData();
        this.setSeries();
    }
    destroy() {
        if (this.chart) {
            this.chart.dispose();
        }
    }
    updateData(data) {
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
    initChart() {
        am4core.useTheme(am4themes_animated);
        this.chart = am4core.create(this.elementId, am4charts.XYChart);
        this.chart.paddingRight = 30;
        this.chart.height = this.vessels.length * this.rowHeight;
        if (this.scrollbar) {
            this.chart.scrollbarX = new am4core.Scrollbar();
            this.chart.scrollbarX.parent =
                this.chart.bottomAxesContainer;
        }
    }
    setRowColor() {
        this.vessels.forEach((name, index) => {
            this.rowColor[name] =
                index % 2 === 0 ? "#4169E1" : "#40E0D0";
        });
    }
    setYaxis() {
        if (!this.chart)
            return;
        const yAxis = this.chart.yAxes.push(new am4charts.CategoryAxis());
        yAxis.dataFields.category = this.mappingKey;
        yAxis.renderer.inversed = true;
        yAxis.renderer.minGridDistance = 1;
        yAxis.renderer.labels.template.truncate = false;
        yAxis.data = this.vessels.map(v => ({
            [this.mappingKey]: v
        }));
    }
    setXaxis() {
        if (!this.chart)
            return;
        const xAxis = this.chart.xAxes.push(new am4charts.DateAxis());
        xAxis.renderer.minGridDistance = 70;
        xAxis.baseInterval = { count: 30, timeUnit: "minute" };
        xAxis.strictMinMax = true;
        xAxis.renderer.opposite = true;
    }
    parseData() {
        this.rawData.forEach(job => {
            this.parsedData.push(Object.assign({ name: job.text, fromDate: moment(job.start).format("YYYY-MM-DD HH:mm"), toDate: moment(job.end).format("YYYY-MM-DD HH:mm"), color: this.rowColor[job.text] }, job));
        });
        if (this.chart) {
            this.chart.data = this.parsedData;
        }
    }
    setSeries() {
        if (!this.chart)
            return;
        const series = this.chart.series.push(new am4charts.ColumnSeries());
        series.dataFields.openDateX = "fromDate";
        series.dataFields.dateX = "toDate";
        series.dataFields.categoryY = this.mappingKey;
        series.columns.template.propertyFields.fill = "color";
        series.columns.template.propertyFields.stroke = "color";
    }
}
