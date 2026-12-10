const series = [
    "sil",
    "gol",
    "cop",
    "wiw",
    "1st",
    "2nd",
    "nol",
    "anl",
    "myth",
    "nal",
    "maf",
    "bab",
    "tre",
    "roy",
    "beb",
    "sun",
    "mnf",
    "stl",
    "spr",
    "sum",
    "win",
    "bbs",
    "chibi",
    "hnn",
    "foals",
    "plp",
    "pup",
    "top",
    "hmp",
    "flp",
    "babc",
    "drc",
    "hal",
    "pro"
]

const searchQueryString = window.location.search;
const urlParameters = new URLSearchParams(searchQueryString);
const serieID = urlParameters.get('series')
let serieIndex = 0;

function initializePage()
{
    // Default to first serie if no param is found
    if (serieID ===  null)
    {
        window.location.href = `${window.location.href}?series=${series[0]}`;
        return;
    }

    for(let i = 0; i < series.length; i++)
    {
        if (series[i] === serieID)
        {
            serieIndex = i;
            break;
        }
    }

    initializeSerieData();
    initializeCardsData(); 
}

// Query Serie
function initializeSerieData()
{
    let url = `http://78.154.103.53:12306/series/${serieID}`;

    fetch(url)
    .then(res => res.json())
    .then(out => {
        console.log(out[0])

        // Setup the Serie UI based on db data
        let serieHeaderLink = document.getElementById("serie-wiki-link");
        serieHeaderLink.href = `https://bellasara.wiki.gg/wiki/${out[0].wiki_link}`;
        serieHeaderLink.innerHTML = out[0].series_name;

        let serieReleaseDate = document.getElementById("serie-release-date");
        if (out[0].release_date == null)
            serieReleaseDate.parentElement.style.display = 'none';
        else
            serieReleaseDate.innerHTML = formatReleaseDate(out[0].release_date, out[0].month_known);

        let serieReleaseCountries = document.getElementById("serie-release-countries");
        if (out[0].release_countries == "")
            serieReleaseCountries.parentElement.style.display = 'none';
        else
            serieReleaseCountries.innerHTML = out[0].release_countries;

        let serieDescription = document.getElementById("serie-description");
        serieDescription.innerHTML = out[0].desc_text;

        let serieLogo = document.getElementById("serie-logo");
        serieLogo.src = `./images/series/${serieID}.png`;

        let nextBtn = document.getElementById("next-serie-btn");
        nextBtn.onclick = (e) => 
            { 
                let nextSerie = serieIndex + 1;
                if (nextSerie >= series.length)
                    nextSerie = 0;
                window.location.href = window.location.href.replace(series[serieIndex], series[nextSerie]);
            }
        let prevBtn = document.getElementById("prev-serie-btn");
        prevBtn.onclick = (e) => 
            { 
                let prevSerie = serieIndex - 1;
                if (prevSerie < 0)
                    prevSerie = series.length - 1;
                window.location.href = window.location.href.replace(series[serieIndex], series[prevSerie]);
            }
    })
    .catch(err => console.log(err));

    function formatReleaseDate(inputDate, knowsMonth)
    {
        let date = "";
        let splitInputDate = inputDate.split("-");
        let year = splitInputDate[0];

        if (!knowsMonth){
            date = year;
        }
        else{
            date = `${getMonthFromNumber(splitInputDate[1])} ${year}`;
        }
        
        return date;
    }

    function getMonthFromNumber(inputMonth)
    {
        switch (inputMonth)
        {
            case "01": return "January";
            case "02": return "February";
            case "03": return "March";
            case "04": return "April";
            case "05": return "May";
            case "06": return "June";
            case "07": return "July";
            case "08": return "August";
            case "09": return "September";
            case "10": return "October";
            case "11": return "November";
            case "12": return "December";
        }
    }
}

// Query Cards
function initializeCardsData()
{
    let url = `http://78.154.103.53:12306/cards/${serieID}`;

    fetch(url)
    .then(res => res.json())
    .then(out => {
        console.log(out)

        let foil = 0;
        let promo = 0;
        let base = 0;

        // Setup the cards from the serie
        let container = document.getElementById('collection');
        for (let i = 0; i < out.length; i++)
        {
            let cardDiv = document.createElement('div');
            container.appendChild(cardDiv);
            let cardImg = document.createElement('img');
            cardDiv.appendChild(cardImg);

            // TODO: setup as tickboxes
            let p = document.createElement('p');
            cardDiv.appendChild(p);

            cardImg.src = `https://bellasara.wiki.gg/images/${out[i].card_image}`
            p.innerHTML = `<br> ☑ Have  ☆ ISO`
            // ☐, class="have"

            switch (out[i].rarity) {
                default:
                case 1:
                case 2:
                case 3:
                    base++;
                    break;
                case 4:
                case 6:
                    foil++;
                    break;
                case 5:
                case 7:
                case 8:
                    promo++;
                    break;
            }
        }

        let fullSetAmount = document.getElementById('serie-fullset-amount');
        fullSetAmount.innerHTML = out.length;

        let baseSetAmount = document.getElementById('serie-baseset-amount');
        if (out.length == base){
            // There's only base cards, no need to display all the stats for nothing, fullSet is enough
            baseSetAmount.parentElement.parentElement.style.display = 'none';
        }
        else{
            baseSetAmount.innerHTML = base;
        }

        let foilSetAmount = document.getElementById('serie-foils-amount');
        if (foil == 0) {
            // There's no foil cards, no need to show the stat bar for them
            foilSetAmount.parentElement.parentElement.style.display = 'none';
        }
        else{
            foilSetAmount.innerHTML = foil;
        }

        let promoSetAmount = document.getElementById('serie-promos-amount');
        if (promo == 0) {
            // There's no promo cards, no need to show the stat bar for them
            promoSetAmount.parentElement.parentElement.style.display = 'none';
        }
        else{
            promoSetAmount.innerHTML = promo;
        }
    })
    .catch(err => console.log(err));
}

initializePage();