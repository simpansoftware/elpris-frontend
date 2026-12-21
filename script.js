const price = document.getElementById("price");
const area = document.getElementById("area");
const ctx = document.getElementById("chart");

const chart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [],
         datasets: [{
            label: "Elpris under dagen",
            data: [],
            fill: true,
            tension: 0.3,
            pointRadius: [],
            pointBackgroundColor: "red",
            pointBorderColor: "black"
        }], 
    },
    options: {
        responsive: true,
        maintainAspectRatio: true
    }
});

async function getPrice(area) {
    const fullDate = new Date();
    const year = fullDate.getFullYear();
    const month = String(fullDate.getMonth() + 1).padStart(2, "0");
    const day = String(fullDate.getDate()).padStart(2, "0");
    const dateReformatted = year + "/" + month + "-" + day + "_" + area
    const index = fullDate.getHours() * 4 + Math.floor(fullDate.getMinutes() / 15)
    const response = await fetch("https://www.elprisetjustnu.se/api/v1/prices/" + dateReformatted + ".json")
    const prices = await response.json()
    price.textContent = prices[index].SEK_per_kWh.toFixed(3) + " kr/kwh";
    const labels = prices.map((price, index) => {
        const hour = Math.floor(index / 4)
        const minutes = (index % 4) * 15;

        return String(hour).padStart(2, "0") + ":" + String(minutes).padStart(2, "0");
    });
    const values = prices.map(price => price.SEK_per_kWh);
    const pointRadius = prices.map((price, i) => {
        return i === index ? 4: 0;
    });
    chart.data.labels = labels;
    chart.data.datasets[0].data = values;
    chart.data.datasets[0].pointRadius = pointRadius;
    chart.update();
}

function updateRatio() {
    const aspectRatio = window.innerWidth / window.innerHeight
    chart.options.aspectRatio = aspectRatio < 0.9 ? 1.5: aspectRatio < 1.3 ? 2.5 : 4
    chart.resize();
}

getPrice(area.value);
updateRatio();

area.addEventListener("change", () => {
    getPrice(area.value);
});

window.addEventListener("resize", updateRatio)