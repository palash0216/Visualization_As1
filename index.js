import * as d3 from 'd3'

d3.csv('/data/athlete_events.csv', d3.autoType)
.then(athletes => {

    console.log(athletes);
    const attributes = Object.keys(athletes[0]);
    console.log(attributes);

    // =========================
    // Data preparation
    // =========================

    const filtered = athletes.filter(d => d.Medal !== null);

    const medalCount = d3.rollup(
        filtered,
        v => v.length,
        d => d.Team
    );

    let data = Array.from(medalCount, ([team, count]) => ({ team, count }));
    data.sort((a, b) => b.count - a.count);
    data = data.slice(0, 10);

    // =========================
    // Layout plot
    // =========================

    const width = 800;
    const height = 500;

    const margin = {
        top: 50,
        right: 20,
        bottom: 120,
        left: 60
    };

    // ✅ Select existing SVG instead of appending a new one
    const svg = d3.select("#visualization")
        .attr("width", width)
        .attr("height", height);

    // =========================
    // Define encodings
    // =========================

    const x = d3.scaleBand()
        .domain(data.map(d => d.team))
        .range([margin.left, width - margin.right])
        .padding(0.2);

    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.count)])
        .nice()
        .range([height - margin.bottom, margin.top]);

    // =========================
    // Draw axes
    // =========================

    svg.append("g")
        .attr("transform", `translate(0,${height - margin.bottom})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("transform", "rotate(-40)")
        .style("text-anchor", "end");

    svg.append("g")
        .attr("transform", `translate(${margin.left},0)`)
        .call(d3.axisLeft(y));

    // =========================
    // Draw marks
    // =========================

    svg.selectAll("rect")
        .data(data)
        .enter()
        .append("rect")
        .attr("x", d => x(d.team))
        .attr("y", d => y(d.count))
        .attr("width", x.bandwidth())
        .attr("height", d => y(0) - y(d.count))
        .attr("fill", "#b07aa1"); // ✅ fill color added

    // =========================
    // Title
    // =========================

    svg.append("text")
        .attr("x", width / 2)
        .attr("y", 25)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .text("Top 10 Teams by Medal Count");

    // X-axis label
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height - 10)
        .attr("text-anchor", "middle")
        .style("font-size", "13px")
        .text("Teams");

    // Y-axis label
    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -(height / 2))
        .attr("y", 15)
        .attr("text-anchor", "middle")
        .style("font-size", "13px")
        .text("Number of Medals");
});