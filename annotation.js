export function addAnnotation(svg, x, y, text) {
    const annotationGroup = svg.append("g")
        .attr("class", "annotation-group")
        .attr("transform", `translate(${x},${y})`);

    const annotationText = annotationGroup.append("text")
        .text(text)
        .attr("class", "annotation")
        .style("font-size", "12px")
        .style("fill", "black");

    const bbox = annotationText.node().getBBox();

    annotationGroup.insert("rect", "text")
        .attr("x", bbox.x - 4)
        .attr("y", bbox.y - 2)
        .attr("width", bbox.width + 8)
        .attr("height", bbox.height + 4)
        .attr("fill", "white")
        .attr("stroke", "#ccc")
        .attr("rx", 4);
}
