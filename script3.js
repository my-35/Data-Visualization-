import { addAnnotation } from "./annotation.js";



export function drawSpendingGDP() {
    d3.select("#stage").html("");

    d3.select("#explanation").html(`
        <h2>Federal Spending as % of GDP</h2>
        <p>This chart visualizes how much the government spends compared to the total size of the U.S. economy. A higher percentage may indicate increased fiscal stimulus or military spending.</p>
    `);

    d3.select("#explanation").html(`
        <h2>Scene 2: Where the Money Goes</h2>
        <p>Spending patterns shift over time. Mandatory programs like Social Security and Medicare have grown steadily, while discretionary spending such as defense fluctuates with policy priorities. Major events like the COVID-19 pandemic cause sharp increases.</p>
    `);



    const margin = { top: 70, right: 180, bottom: 60, left: 90 },
        width = 900 - margin.left - margin.right,
        height = 540 - margin.top - margin.bottom;

    const svg = d3.select("#stage")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    d3.csv("spending_gdp.csv").then(raw => {
        raw.forEach(d => { d.Year = +d.Year; d.PercentGDP = +d.PercentGDP; });

        const categories = Array.from(new Set(raw.map(d => d.Category)));

        const yearMap = d3.rollup(
            raw,
            v => Object.fromEntries(v.map(d => [d.Category, d.PercentGDP])),
            d => d.Year
        );

        const data = Array.from(yearMap, ([Year, obj]) => ({ Year, ...obj }))
            .sort((a, b) => a.Year - b.Year);

        const x = d3.scaleLinear()
            .domain(d3.extent(data, d => d.Year))
            .range([0, width]);

        const stack = d3.stack().keys(categories);
        const stacked = stack(data);

        const y = d3.scaleLinear()
            .domain([0, d3.max(stacked[stacked.length - 1], d => d[1]) * 1.05])
            .range([height, 0]);

        const color = d3.scaleOrdinal(categories, d3.schemeTableau10);

        const xAxis = d3.axisBottom(x).tickFormat(d3.format("d"));
        const yAxis = d3.axisLeft(y);
        const yGrid = d3.axisLeft(y).tickSize(-width).tickFormat("");

        svg.append("g").attr("class", "grid").call(yGrid);
        svg.append("g").attr("transform", `translate(0,${height})`).call(xAxis);
        svg.append("g").call(yAxis);

        svg.append("text")
            .attr("x", width / 2).attr("y", height + 40)
            .attr("text-anchor", "middle").attr("class", "axis-label")
            .text("Year");

        svg.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -height / 2).attr("y", -70)
            .attr("text-anchor", "middle").attr("class", "axis-label")
            .text("Spending (% of GDP)");

        const area = d3.area()
            .x(d => x(d.data.Year))
            .y0(d => y(d[0]))
            .y1(d => y(d[1]));

        svg.selectAll(".layer")
            .data(stacked)
            .enter().append("path")
            .attr("class", "layer")
            .attr("fill", d => color(d.key))
            .attr("d", area);

        const tooltip = d3.select("body")
            .append("div").attr("class", "tooltip").style("opacity", 0);

        const showTip = (event, year) => {
            const row = raw.filter(r => r.Year === year);
            tooltip.transition().duration(100).style("opacity", 1);
            tooltip.html(
                `<strong>${year}</strong><br>` +
                row.map(r => `${r.Category}: ${r.PercentGDP.toFixed(1)}%`).join("<br>")
            )
                .style("left", event.pageX + 10 + "px")
                .style("top", event.pageY - 28 + "px");
        };
        const hideTip = () => tooltip.transition().duration(200).style("opacity", 0);

        svg.selectAll(".hover-rect")
            .data(data)
            .enter().append("rect")
            .attr("class", "hover-rect")
            .attr("x", d => x(d.Year) - 6)
            .attr("y", 0)
            .attr("width", 12).attr("height", height)
            .attr("fill", "transparent")
            .on("mousemove", (e, d) => showTip(e, d.Year))
            .on("mouseout", hideTip);

        const legend = svg.append("g")
            .attr("transform", `translate(${width + 24},10)`);

        categories.forEach((cat, i) => {
            legend.append("rect")
                .attr("x", 0).attr("y", i * 22 - 7)
                .attr("width", 14).attr("height", 14)
                .attr("fill", color(cat));
            legend.append("text")
                .attr("x", 20).attr("y", i * 22 + 4)
                .text(cat).style("font-size", "13px");
        });
        const year2020 = data.find(d => d.Year === 2020);
        if (year2020) addAnnotation(
            svg, x(2020) + 8, y(stacked[stacked.length - 1].find(d => d.data.Year === 2020)[1]) - 14,
            "Pandemic relief surge"
        );
        svg.append("text")
            .attr("x", width / 2).attr("y", -30)
            .attr("text-anchor", "middle")
            .style("font-size", "20px").style("font-weight", 700)
            .text("Federal Spending by Category · % of GDP (1962 – 2022)");
    });
}
