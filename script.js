const price = document.getElementById("price");
const area = document.getElementById("area");
const currency = document.getElementById("currency")
const ctx = document.getElementById("chart");

const timeFormatter = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Stockholm",
    hour: "2-digit",
    minute: "2-digit",
});

const chart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [],
         datasets: [{
            label: "Elpris under dagen (" + unitLabel() + ")",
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

function sthlm(date = new Date()) {
    const formatted = new Intl.DateTimeFormat("sv-SE", {timeZone: "Europe/Stockholm"}).format(date)
    const [year, month, day] = formatted.split("-")
    return { year, month, day }
}

function toUnit(kwh) {
    return kwh * Number(currency.value);
}

function unitLabel() {
    return currency.value === "100" ? "öre/kWh" : "kr/kWh"
}

async function getPrice(area) {
    const { year, month, day } = sthlm();
    const dateReformatted = year + "/" + month + "-" + day + "_" + area;
    const now = Date.now();
    try {
        const response = await fetch("https://www.elprisetjustnu.se/api/v1/prices/" + dateReformatted + ".json")
        if (!response.ok) {
            price.textContent = "Kunde inte hitta elpriser. Vänligen försök senare."
            throw new Error("HTTP" + response.status)
        }
        const prices = await response.json()
        const index = prices.findIndex(p => Date.parse(p.time_start) <= now && now < Date.parse(p.time_end));
        if (index !== -1 ) {
            price.textContent = toUnit(prices[index].SEK_per_kWh).toFixed(currency.value === "100" ? 1 : 3) + " " + unitLabel();
        } else {
            price.textContent = "Inget pris hittades för nu."
        }
        if (prices.length === 0) {
            price.textContent = "Kunde inte hitta elpriser. Vänligen försök senare."
            throw new Error("Response empty. HTTP" + response.status) 
        }
        
        const labels = prices.map(p => timeFormatter.format(new Date(p.time_start)));
        const values = prices.map(price => toUnit(price.SEK_per_kWh));
        const pointRadius = prices.map((price, i) => {
            return i === index ? 4: 0;
        });
        chart.data.labels = labels;
        chart.data.datasets[0].label = "Elpris under dagen (" + unitLabel() + ")";
        chart.data.datasets[0].data = values;
        chart.data.datasets[0].pointRadius = pointRadius;
        chart.update();
    } catch (err) {
        price.textContent = "Kunde inte hitta elpriser. Vänligen försök senare."
        console.error("Could not get API response (i assume its api worst case go fix this): ", err)
    }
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

currency.addEventListener("change", () => {
    getPrice(area.value);
});

window.addEventListener("resize", updateRatio)