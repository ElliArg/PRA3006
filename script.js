console.log("script.js connected");
const graphContainer=document.getElementById("panthera-bubbles");
console.log("graphContainer");
console.log("d3");
const svg = d3.select(graphContainer).append("svg");
svg.attr("width", 1400).attr("height", 1200);
const sparqlquery=`SELECT DISTINCT ?country ?countryLabel ?species ?speciesLabel WHERE {
  ?species wdt:P171* wd:Q127960. # Panthera genus
  ?species wdt:P9714 ?country.   # Taxon range / distribution country
  
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;
const url="https://query.wikidata.org/sparql?query=" + encodeURIComponent(sparqlquery) + "&format=json";
fetch(url)
  .then((response) => response.json())
  .then((data) => {const countriesBySpecies={};
  for (const row of data.results.bindings) {
      const species = row.speciesLabel?.value;
      const country = row.countryLabel?.value;
      if (species && country) {
        if (!countriesBySpecies[species]) {
          countriesBySpecies[species] = new Set();
        }
        countriesBySpecies[species].add(country);
      }
    }
    console.log(countriesBySpecies)
    const bubbleData = [];
    for (const species in countriesBySpecies) {
      bubbleData.push({
        name: species,
        value: countriesBySpecies[species].size,
      });
    }
    console.log(bubbleData);
    const root = d3
      .pack()
      .size([1400, 1200])
      .padding(25)(
        d3.hierarchy({ children: bubbleData }).sum((d) => d.value)
      );
const speciesColors = [
      ["snow leopard", "skyblue"],
      ["leopard", "forestgreen"],
      ["panthera pardus", "forestgreen"],
      ["lion", "gold"],
      ["tiger", "darkorange"],
      ["jaguar", "mediumpurple"],
    ];

    function getBaseColor(d) {
      const name = d.data.name.toLowerCase();
      for (const [keyword, color] of speciesColors) {
        if (name.includes(keyword)) {
          if (name !== keyword) {
            return d3.color(color).brighter(0.8).toString();
        }
          return color;
        }
      }
      return "lightgray";
    }

    svg
      .selectAll("circle")
      .data(root.leaves())
      .enter()
      .append("circle")
      .attr("cx", (d) => d.x)
      .attr("cy", (d) => d.y)
      .attr("r", (d) => d.r)
      .attr("fill", getBaseColor);
    svg
      .selectAll("text")
      .data(root.leaves())
      .enter()
      .append("text")
      .attr("x", (d) => d.x)
      .attr("y", (d) => d.y)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .text((d) => d.data.name);
});
