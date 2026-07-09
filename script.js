
async function getdata() {
    const apikey = "270ff85916fc657e5721524dd6bac918";

    const city = document.getElementById("cityInput").value;

    if (!city) {
        alert("Please enter a city name");
        return;
    }

    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apikey}&units=metric`
        );

        const data = await response.json();

        if (data.cod !== 200) {
            alert("City not found!");
            return;
        }

        document.getElementById("city").textContent = data.name;
        document.getElementById("temp").textContent = data.main.temp;
        document.getElementById("clouds").textContent = data.clouds.all;
        document.getElementById("visibility").textContent = data.visibility;
        document.getElementById("wind").textContent = data.wind.speed;
        

        document.getElementById("weatherCard").style.display = "block";

    } catch (error) {
        console.error(error);
        alert("Something went wrong!");
    }
}