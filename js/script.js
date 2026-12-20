// WETTERI - MAIN JAVASCRIPT

// SAVED AVATAR

let selectedAvatar =
    Number(localStorage.getItem("selectedAvatar")) || 1;


// SHOW AND HIDE PAGES

function showPage(pageName) {

    const pages = [
        "dashboard",
        "avatar",
        "weather",
        "backpack",
        "alert"
    ];

    pages.forEach(page => {

        const element = document.getElementById(
            page + "-page"
        );

        if (element) {
            element.style.display =
                page === pageName ? "block" : "none";
        }

    });

    if (pageName === "avatar") {
        selectAvatar(selectedAvatar, false);
    }
}


// SELECT AVATAR

function selectAvatar(number, saveSelection = true) {

    selectedAvatar = number;

    if (saveSelection) {
        localStorage.setItem("selectedAvatar", number);
    }

    document.querySelectorAll(".avatar-option").forEach(option => {
        option.classList.remove("selected");
    });

    const selectedOption = document.getElementById(
        "option-" + number
    );

    if (selectedOption) {
        selectedOption.classList.add("selected");
    }

    const message = document.getElementById("save-message");

    if (message) {
        message.textContent = "";
    }
}


// UPDATE TEMPERATURES

function updateTemperatures(nowTemp, laterTemp) {

    document.getElementById("now-temperature").textContent =
        nowTemp + "°C";

    document.getElementById("later-temperature").textContent =
        laterTemp + "°C";

    updateDashboardAvatar();
}


// WEATHER DESCRIPTION

function getWeatherDescription(code) {

    if (code === 0) return "Clear sky";

    if ([1, 2].includes(code)) return "Partly cloudy";

    if (code === 3) return "Overcast";

    if ([45, 48].includes(code)) return "Foggy";

    if ([51, 53, 55, 56, 57].includes(code)) {
        return "Drizzle";
    }

    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return "Rainy";
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return "Snowy";
    }

    if ([95, 96, 99].includes(code)) {
        return "Thunderstorm";
    }

    return "Weather information";
}


// LOAD WEATHER FROM OPEN-METEO API

async function loadWeather() {

    try {

        const response = await fetch(
            "https://api.open-meteo.com/v1/forecast?latitude=52.3759&longitude=9.7320&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m,precipitation_probability&timezone=Europe%2FBerlin&forecast_days=2"
        );

        if (!response.ok) {
            throw new Error("Weather data could not be loaded.");
        }

        const data = await response.json();

        // CURRENT WEATHER

        const currentTemp = Math.round(
            data.current.temperature_2m
        );

        const feelsLike = Math.round(
            data.current.apparent_temperature
        );

        const humidity =
            data.current.relative_humidity_2m;

        const windSpeed = Math.round(
            data.current.wind_speed_10m
        );

        const description = getWeatherDescription(
            data.current.weather_code
        );

        // TEMPERATURE THREE HOURS LATER

        const currentTime = new Date(data.current.time);

        const targetTime = new Date(
            currentTime.getTime() + 3 * 60 * 60 * 1000
        );

        let laterIndex = 0;
        let smallestDifference = Infinity;

        data.hourly.time.forEach((time, index) => {

            const difference = Math.abs(
                new Date(time).getTime() - targetTime.getTime()
            );

            if (difference < smallestDifference) {
                smallestDifference = difference;
                laterIndex = index;
            }

        });

        const laterTemp = Math.round(
            data.hourly.temperature_2m[laterIndex]
        );

        // UPDATE DASHBOARD

        updateTemperatures(currentTemp, laterTemp);

        document.getElementById("dashboard-temperature").textContent =
            currentTemp + "°C";
            document.querySelector(".temperature p").textContent =
            description;

        // UPDATE WEATHER DETAILS PAGE

        document.getElementById("details-temperature").textContent =
            currentTemp + "°C";

        document.getElementById("weather-description").textContent =
            description;

        document.getElementById("feels-like").textContent =
            feelsLike + "°C";

        document.getElementById("humidity").textContent =
            humidity + "%";

        document.getElementById("wind-speed").textContent =
            windSpeed + " km/h";

        document.getElementById("humidity-summary").textContent =
            humidity + "%";

        document.getElementById("wind-summary").textContent =
            windSpeed + " km/h";

        // UPDATE ICE WARNING

        const iceMessage = document.getElementById(
            "ice-warning-message"
        );

        if (currentTemp <= 2) {

            iceMessage.textContent =
                "Low temperatures detected. Icy roads may be possible!";

        } else {

            iceMessage.textContent =
                "No immediate freezing risk based on current air temperature. Stay careful!";
        }

    } catch (error) {

        console.error("Weather error:", error);

    }

}


// GET OUTFIT BASED ON TEMPERATURE

function getOutfit(temperature) {

    if (temperature > 20) {
        return "summer";
    } else if (temperature >= 10) {
        return "mild";
    } else {
        return "winter";
    }

}


// UPDATE DASHBOARD AVATAR IMAGES

function updateDashboardAvatar() {

    const nowAvatar = document.getElementById("now-avatar");

    const laterAvatar = document.getElementById("later-avatar");

    const temperatures = document.querySelectorAll(
        ".avatar-card .temp-label"
    );

    const nowTemperature = parseFloat(
        temperatures[0].textContent
    );

    const laterTemperature = parseFloat(
        temperatures[1].textContent
    );

    const nowOutfit = getOutfit(nowTemperature);

    const laterOutfit = getOutfit(laterTemperature);

    nowAvatar.src =
        `images/avatar${selectedAvatar}_${nowOutfit}.png`;

    laterAvatar.src =
       ` images/avatar${selectedAvatar}_${laterOutfit}.png`;

}


// SAVE SELECTED AVATAR

function saveAvatar() {

    localStorage.setItem("selectedAvatar", selectedAvatar);

    updateDashboardAvatar();

    document.getElementById("save-message").textContent =
        "Your avatar has been saved!";

    setTimeout(() => {
        showPage("dashboard");
    }, 1000);

}


// LOAD WEBSITE

document.addEventListener("DOMContentLoaded", function() {

    updateDashboardAvatar();

    loadWeather();

});
