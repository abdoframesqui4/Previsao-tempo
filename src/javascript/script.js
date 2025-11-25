document.querySelector("#search button").addEventListener("click", async (event) => {
    event.preventDefault();

    const cityname = document.querySelector("#city_name").value;

    if (!cityname) {
      return showAlert("Você precisa digitar uma cidade");
    }

    const apiKey = "f3a7ca9b619361f0ccabe9975ec17a8f";
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURI(
      cityname
    )}&appid=${apiKey}&units=metric&lang=pt_br`;

    try {
      const results = await fetch(apiUrl);
      const json = await results.json();

      if (json.cod === 200) {
        const weatherData = {
          city: json.name,
          country: json.sys.country,
          temp: json.main.temp,
          tempMax: json.main.temp_max,
          tempMin: json.main.temp_min,
          description: json.weather[0].description,
          tempIcon: json.weather[0].icon,
          windSpeed: json.wind.speed,
          humidity: json.main.humidity,
        };

        // mostra na tela
        showInfo(weatherData);

        // salva no histórico no php
        saveHistory(weatherData);
      } else {
        showAlert("Não foi possível localizar...");
      }
    } catch (error) {
      console.error(error);
      showAlert("Erro ao buscar dados. Tente novamente.");
    }
  });

function showInfo(json) {
  showAlert("");

  document.querySelector("#weather").classList.add("show");

  document.querySelector("#title").innerHTML = `${json.city}, ${json.country}`;

  document.querySelector("#temp_value").innerHTML = `${json.temp
    .toFixed(1)
    .replace(".", ",")} <sup>°C</sup>`;
  document.querySelector("#temp_description").innerHTML = `${json.description}`;
  document
    .querySelector("#temp_img")
    .setAttribute(
      "src",
      `https://openweathermap.org/img/wn/${json.tempIcon}@2x.png`
    );

  document.querySelector("#temp_max").innerHTML = `${json.tempMax
    .toFixed(1)
    .replace(".", ",")} <sup>°C</sup>`;
  document.querySelector("#temp_min").innerHTML = `${json.tempMin
    .toFixed(1)
    .replace(".", ",")} <sup>°C</sup>`;
  document.querySelector("#humidity").innerHTML = `${json.humidity}%`;
  document.querySelector("#wind").innerHTML = `${json.windSpeed.toFixed(
    1
  )} km/h`;
}

function showAlert(msg) {
  document.querySelector("#alert").innerHTML = msg;
}

async function saveHistory(data) {
  try {
    await fetch("save_history.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  } catch (e) {
    console.error("Erro ao salvar histórico:", e);
  }
}

// ----------- "botao ver historico" -----------

const historyBtn = document.querySelector("#history_btn");

if (historyBtn) {
  historyBtn.addEventListener("click", async (event) => {
    event.preventDefault();

    try {
      const response = await fetch("load_history.php");
      const history = await response.json();

      let historyDiv = document.querySelector("#history");
      if (!historyDiv) {
        historyDiv = document.createElement("div");
        historyDiv.id = "history";
        historyDiv.classList.add("history-box"); // ← substitui os styles inline
        document.querySelector("#container").appendChild(historyDiv);
      }
      if (!Array.isArray(history) || history.length === 0) {
        historyDiv.innerHTML = "<p>Nenhuma pesquisa registrada ainda.</p>";
        return;
      }

      let html = "<h2>Histórico de pesquisas</h2>";
      html += "<ul>";

      history
        .slice()
        .reverse()
        .forEach((item) => {
          const temp =
            typeof item.temp === "number"
              ? item.temp.toFixed(1).replace(".", ",")
              : item.temp;

          const dateStr = item.searched_at
            ? new Date(item.searched_at).toLocaleString("pt-BR")
            : "";

          html += `<li>
              <strong>${item.city}, ${item.country}</strong> - ${temp} °C - ${
            item.description
          } <br/>
              <small>${dateStr}</small>
            </li>`;
        });

      html += "</ul>";

      historyDiv.innerHTML = html;
    } catch (error) {
      console.error(error);
      showAlert("Erro ao carregar histórico.");
    }
  });
}
