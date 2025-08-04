
import { addAnnotation } from "./annotation.js";


export function drawDeficitDebt() {
    d3.select("#stage").html("");

    d3.select("#explanation").html(`
        <h2>Deficit vs Debt Over Time</h2>
        <p>This chart shows the U.S. federal deficit and total debt from 1960 to the present.</p>
    `);

    const margin = { top: 70, right: 160, bottom: 60, left: 90 },
        width = 900 - margin.left - margin.right,
        height = 540 - margin.top - margin.bottom;

    const svg = d3.select("#stage")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    d3.csv("deficit_and_debt.csv").then(data => {
        data.forEach(d => {
            d.Year = +d.Year;
            d.Deficit = +d.Deficit;
            d.Debt = +d.Debt;
        });

        const x = d3.scaleLinear()
            .domain(d3.extent(data, d => d.Year))
            .range([0, width]);

        const y = d3.scaleLinear()
            .domain([0, d3.max(data, d => Math.max(d.Deficit, d.Debt)) * 1.05])
            .range([height, 0]);

        const xAxis = d3.axisBottom(x).tickFormat(d3.format("d"));
        const yAxis = d3.axisLeft(y).tickFormat(d3.format(","));
        const yGrid = d3.axisLeft(y).tickSize(-width).tickFormat("");

        svg.append("g").attr("class", "grid").call(yGrid);
        svg.append("g").attr("transform", `translate(0,${height})`).call(xAxis);
        svg.append("g").call(yAxis);

        svg.append("text")
            .attr("x", width / 2).attr("y", height + 40)
            .attr("text-anchor", "middle")
            .attr("class", "axis-label")
            .text("Year");

        svg.append("text")
            .attr("transform", "rotate(-90)")
            .attr("y", -70).attr("x", -height / 2)
            .attr("text-anchor", "middle")
            .attr("class", "axis-label")
            .text("Amount (Billions of $)");

        const line = field =>
            d3.line()
                .x(d => x(d.Year))
                .y(d => y(Math.abs(d[field])));

        svg.append("path")
            .datum(data)
            .attr("class", "debt-line")
            .attr("d", line("Debt"));

        svg.append("path")
            .datum(data)
            .attr("class", "deficit-line")
            .attr("d", line("Deficit"));

        const tooltip = d3.select("body")
            .append("div")
            .attr("class", "tooltip")
            .style("opacity", 0);

        const showTip = (event, d) => {
            tooltip.transition().duration(100).style("opacity", 1);
            tooltip.html(
                `<strong>${d.Year}</strong><br/>
         Debt: $${d3.format(",")(d.Debt)} B<br/>
         Deficit: $${d3.format("+,")(d.Deficit)} B`)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
        };
        const hideTip = () => tooltip.transition().duration(200).style("opacity", 0);

        svg.selectAll(".hover-rect")
            .data(data)
            .enter().append("rect")
            .attr("class", "hover-rect")
            .attr("x", d => x(d.Year) - 5)
            .attr("y", 0)
            .attr("width", 10)
            .attr("height", height)
            .attr("fill", "transparent")
            .style("pointer-events", "all")
            .on("mousemove", showTip)
            .on("mouseout", hideTip);

        const legend = svg.append("g").attr("transform", `translate(${width + 20},20)`);

        const items = [
            { label: "Debt", color: "#2E7BEA" },
            { label: "Deficit", color: "#E23A3A" }
        ];
        legend.selectAll("legend-dots")
            .data(items)
            .enter().append("circle")
            .attr("cx", 0).attr("cy", (d, i) => i * 22)
            .attr("r", 6).attr("fill", d => d.color);

        legend.selectAll("legend-text")
            .data(items)
            .enter().append("text")
            .attr("x", 12).attr("y", (d, i) => i * 22 + 4)
            .text(d => d.label)
            .attr("font-size", "13px");

        svg.selectAll(".deficit-dot")
            .data(data)
            .enter().append("circle")
            .attr("class", "deficit-dot")
            .attr("cx", d => x(d.Year))
            .attr("cy", d => y(Math.abs(d.Deficit)))
            .attr("r", 3);

        svg.selectAll(".debt-dot")
            .data(data)
            .enter().append("circle")
            .attr("class", "debt-dot")
            .attr("cx", d => x(d.Year))
            .attr("cy", d => y(d.Debt))
            .attr("r", 3);


        const annoData = [
            { year: 2009, text: "Great Recession stimulus" },
            { year: 2020, text: "COVID relief & recession" }
        ];


        annoData.forEach(a => {
            const d = data.find(row => row.Year === a.year);
            if (d) addAnnotation(svg, x(d.Year) + 6, y(d.Debt) - 12, a.text);
        });
        svg.append("text")
            .attr("x", width / 2).attr("y", -30)
            .attr("text-anchor", "middle")
            .style("font-size", "20px").style("font-weight", 700)
            .text("U.S. Federal Deficit vs Debt · 1960-2022");

    });
}

