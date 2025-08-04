import { addAnnotation } from "./annotation.js";
export function drawTaxChart() {
    d3.select("#stage").html("");

    d3.select("#explanation").html(`
        <h2>Tax Revenue Breakdown</h2>
        <p>This view breaks down the different sources of U.S. tax revenue such as individual income tax and corporate tax and how they've changed over time.</p>
    `);

    d3.select("#explanation").html(`
        <h2>Scene 3: How We Pay For It</h2>
        <p>Most U.S. revenue comes from individual income taxes and payroll taxes. Corporate taxes have declined as a share of GDP. When revenue can't keep up with spending, deficits grow, and the debt increases.</p>
    `);

    const margin = { top: 70, right: 160, bottom: 60, left: 90 },
        width = 900 - margin.left - margin.right,
        height = 540 - margin.top - margin.bottom;

    const svg = d3.select("#stage").append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    d3.csv("taxes_gdp.csv").then(raw => {
        const nested = d3.group(raw, d => +d.Year);
        const data = Array.from(nested, ([year, rows]) => {
            const rec = { Year: year, Individual: null, Corporate: null };
            rows.forEach(r => {
                if (r.Category === "Individual income taxes") rec.Individual = +r.PercentGDP;
                if (r.Category === "Corporate income taxes") rec.Corporate = +r.PercentGDP;
            });
            return rec;
        });

        const x = d3.scaleLinear()
            .domain(d3.extent(data, d => d.Year))
            .range([0, width]);

        const y = d3.scaleLinear()
            .domain([0, d3.max(data, d => Math.max(d.Individual, d.Corporate)) * 1.1])
            .range([height, 0]);

        svg.append("g").attr("class", "grid").call(d3.axisLeft(y)
            .tickSize(-width).tickFormat(""));
        svg.append("g").attr("transform", `translate(0,${height})`).call(d3.axisBottom(x).tickFormat(d3.format("d")));
        svg.append("g").call(d3.axisLeft(y));

        svg.append("text")
            .attr("class", "axis-label")
            .attr("x", width / 2).attr("y", height + 40).attr("text-anchor", "middle")
            .text("Year");
        svg.append("text")
            .attr("class", "axis-label")
            .attr("transform", "rotate(-90)")
            .attr("x", -height / 2).attr("y", -70).attr("text-anchor", "middle")
            .text("Revenue (% of GDP)");

        const lineGen = field => d3.line()
            .defined(d => d[field] != null)
            .x(d => x(d.Year))
            .y(d => y(d[field]));

        svg.append("path").datum(data)
            .attr("fill", "none").attr("stroke", "#2E7BEA").attr("stroke-width", 2)
            .attr("d", lineGen("Individual"));

        svg.append("path").datum(data)
            .attr("fill", "none").attr("stroke", "#2ECC71").attr("stroke-width", 2)
            .attr("d", lineGen("Corporate"));

        const tip = d3.select("body").append("div")
            .attr("class", "tooltip").style("opacity", 0);
        const show = (e, d) => {
            tip.transition().duration(80).style("opacity", 1)
                .html(`<strong>${d.Year}</strong><br>
                Individual: ${d.Individual?.toFixed(1)}%<br>
                Corporate: ${d.Corporate?.toFixed(1)}%`)
                .style("left", e.pageX + 10 + "px")
                .style("top", e.pageY - 28 + "px");
        };
        const hide = () => tip.transition().duration(150).style("opacity", 0);

        svg.selectAll(".hover-rect")
            .data(data).enter().append("rect")
            .attr("class", "hover-rect")
            .attr("x", d => x(d.Year) - 6)
            .attr("y", 0)
            .attr("width", 12).attr("height", height)
            .attr("fill", "transparent")
            .on("mousemove", show).on("mouseout", hide);
        const legend = svg.append("g").attr("transform", `translate(${width + 24},20)`);
        [
            { label: "Individual", color: "#2E7BEA" },
            { label: "Corporate", color: "#2ECC71" }
        ].forEach((it, i) => {
            legend.append("circle").attr("cx", 0).attr("cy", i * 22).attr("r", 6).attr("fill", it.color);
            legend.append("text").attr("x", 12).attr("y", i * 22 + 4).text(it.label).style("font-size", "13px");
        });

        [
            { year: 1987, text: "Tax Reform Act 1986" },
            { year: 2018, text: "TCJA cuts" }
        ].forEach(a => {
            const d = data.find(r => r.Year === a.year);
            if (d) addAnnotation(svg, x(d.Year) + 8, y(d.Individual ?? d.Corporate) - 20, a.text);
        });

        svg.append("text")
            .attr("x", width / 2).attr("y", -30).attr("text-anchor", "middle")
            .style("font-size", "20px").style("font-weight", 700)
            .text("Individual vs Corporate Tax Revenue · % of GDP (1962 - 2022)");

    });
}
