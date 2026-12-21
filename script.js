const price = document.getElementById("price");
const area = document.getElementById("area");

function getPrice(area) {
    const fullDate = new Date();
    const year = fullDate.getFullYear();
    const month = fullDate.getMonth();
    const day = fullDate.getDate();
    const dateReformatted = year + "/" + month + "-" + day + "_" + area
    // todo: figure out how to get the index thingamajig 
    const response = fetch("https://www.elprisetjustnu.se/api/v1/prices/" + dateReformatted + ".json")
    const prices = response.json()
}

getPrice(area.value);