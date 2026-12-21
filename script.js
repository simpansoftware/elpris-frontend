const price = document.getElementById("price");
const area = document.getElementById("area");

async function getPrice(area) {
    const fullDate = new Date();
    const year = fullDate.getFullYear();
    const month = String(fullDate.getMonth() + 1).padStart(2, "0");
    const day = String(fullDate.getDate()).padStart(2, "0");
    const dateReformatted = year + "/" + month + "-" + day + "_" + area
    const index = fullDate.getHours() * 4 + Math.floor(fullDate.getMinutes() / 15)
    const response = await fetch("https://www.elprisetjustnu.se/api/v1/prices/" + dateReformatted + ".json")
    const prices = await response.json()
    price.textContent = prices[index].SEK_per_kWh.toFixed(2); + " kr/kwh";
}

getPrice(area.value);

area.addEventListener("change", () => {
    getPrice(area.value);
});