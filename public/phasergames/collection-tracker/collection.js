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
const language = urlParameters.get('language');
const rarity = urlParameters.get('rarity');
const artist = urlParameters.get('artist');
const herd = urlParameters.get('herd');
const reversedOrdering = urlParameters.get('reversed');
const orderingType = urlParameters.get('ordering');
let serieID = urlParameters.get('series');
let serieIndex = 0;

let cards = [];

let serieJSON; // TODO: get the /series json and then filter from there the current serie data
let cardsJSON;
let artJSON;
let artistsJSON;

function initializePage()
{
    // Default to first serie if no param is found
    if (serieID ===  null) {
        serieID = series[0];
    }

    for(let i = 0; i < series.length; i++)
    {
        if (series[i] === serieID)
        {
            serieIndex = i;
            break;
        }
    }

    fetch("http://78.154.103.53:12306/cards/")
    .then(res => res.json())
    .then(out => {
        console.log(out)
        cardsJSON = out;

        fetch("http://78.154.103.53:12306/artists")
        .then(res => res.json())
        .then(out => {
            console.log(out)
            artistsJSON = out;

            fetch("http://78.154.103.53:12306/arts")
            .then(res => res.json())
            .then(out => {
                console.log(out)
                artJSON = out;
                
                updatePage();
            })
            .catch(err => console.log(err));
        })
        .catch(err => console.log(err));
    })
    .catch(err => console.log(err));
}

function updatePage()
{
    let cards = filterData(serieID, rarity, artist, language, herd)
    cards = orderData(orderingType, reversedOrdering, cards);

    initializeSerieData();
    initializeCardsData(cards); 
}

// Query Serie
function initializeSerieData()
{
    let url = `http://78.154.103.53:12306/series/${serieID}`;

    fetch(url)
    .then(res => res.json())
    .then(out => {
        console.log(out[0])
        serieJSON = out;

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
        let nextSerie = serieIndex + 1;
        if (nextSerie >= series.length)
            nextSerie = 0;
        nextBtn.innerHTML = `Next (${series[nextSerie].toUpperCase()})`;
        nextBtn.onclick = (e) => 
            { 
                serieIndex = nextSerie;
                serieID = series[nextSerie];
                updatePage();
            }

        let prevBtn = document.getElementById("prev-serie-btn");
        let prevSerie = serieIndex - 1;
        if (prevSerie < 0)
            prevSerie = series.length - 1;
        prevBtn.innerHTML = `Previous (${series[prevSerie].toUpperCase()})`;
        prevBtn.onclick = (e) => 
            { 
                serieIndex = prevSerie;
                serieID = series[prevSerie];
                updatePage();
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
function initializeCardsData(out)
{
    for (let i = cards.length - 1; i >= 0; i--) {
        cards[i].remove();
    }

    let foil = 0;
    let promo = 0;
    let base = 0;

    // Setup the cards from the serie
    let container = document.getElementById('collection');
    for (let i = 0; i < out.length; i++)
    {
        let isFoil = false;
        let isPromo = false;
        switch (out[i].rarity) {
            default:
            case 1:
            case 2:
            case 3:
                base++;
                break;
            case 4:
                foil++;
                isFoil = true;
                break;
            case 5:
            case 6:
            case 7:
            case 8:
                promo++;
                isPromo = true;
                break;
        }

        let cardDiv = document.createElement('div');
        container.appendChild(cardDiv);
        let cardImg = document.createElement('img');
        cardDiv.appendChild(cardImg);
        let br = document.createElement('br');
        cardDiv.appendChild(br);

        let haveTickBox = document.createElement('input');
        haveTickBox.type = "checkbox";
        haveTickBox.name = `haveCheckbox_${i}`
        haveTickBox.id = haveTickBox.name;
        haveTickBox.onchange = (e) => {
            onHaveCheckboxChanged(haveTickBox, cardImg, isPromo, isFoil);
        }

        let haveTickBoxLabel = document.createElement('label');
        haveTickBoxLabel.for = haveTickBox.name;
        haveTickBoxLabel.innerHTML = " Have  ☆ ISO";

        cardDiv.appendChild(haveTickBox);
        cardDiv.appendChild(haveTickBoxLabel);

        cardImg.src = `https://bellasara.wiki.gg/images/${out[i].card_image}`
        cards.push(cardDiv);
    }

    let fullSetAmount = document.getElementById('serie-fullset-amount');
    fullSetAmount.innerHTML = out.length;

    setTotalAmount('serie-baseset-amount', out.length, base);
    setTotalAmount('serie-foils-amount', out.length, foil);
    setTotalAmount('serie-promos-amount', out.length, promo);

    function setTotalAmount(id, totalAmount, ownedAmount)
    {
        let setAmount = document.getElementById(id);
        if (totalAmount == ownedAmount || ownedAmount == 0) {
            // There's only this type of cards OR none of this type of cards
            setAmount.parentElement.parentElement.style.display = 'none';
        }
        else{
            setAmount.innerHTML = ownedAmount;
        }
    }

    function setMeterSize(idMeter, ownedAmount, totalAmount) {
        let meter = document.getElementById(idMeter);
        let amount = ((parseInt(ownedAmount.innerHTML) * 100) / totalAmount)
        if (amount == 100) {
            meter.parentElement.className = "meter nostripes";
        }
        else{
            meter.parentElement.className = "meter";
        }
        meter.style.width = amount + "%";
    }

    function onHaveCheckboxChanged(checkbox, cardImg, isPromo, isFoil)
    {
        let fullSetAmountOwned = document.getElementById('serie-fullset-amount-owned');
        let baseSetAmountOwned = document.getElementById('serie-baseset-amount-owned');
        let foilSetAmountOwned = document.getElementById('serie-foils-amount-owned');
        let promoSetAmountOwned = document.getElementById('serie-promos-amount-owned');

        if (checkbox.checked){
            cardImg.className = "have";
            fullSetAmountOwned.innerHTML = parseInt(fullSetAmountOwned.innerHTML) + 1;

            if (isPromo) {
                promoSetAmountOwned.innerHTML = parseInt(promoSetAmountOwned.innerHTML) + 1;
            }
            else if (isFoil){
                foilSetAmountOwned.innerHTML = parseInt(foilSetAmountOwned.innerHTML) + 1;
            }
            else{
                baseSetAmountOwned.innerHTML = parseInt(baseSetAmountOwned.innerHTML) + 1;
            }
        }
        else {
            cardImg.className = "";
            fullSetAmountOwned.innerHTML = parseInt(fullSetAmountOwned.innerHTML) - 1;

            if (isPromo) {
                promoSetAmountOwned.innerHTML = parseInt(promoSetAmountOwned.innerHTML) - 1;
            }
            else if (isFoil){
                foilSetAmountOwned.innerHTML = parseInt(foilSetAmountOwned.innerHTML) - 1;
            }
            else{
                baseSetAmountOwned.innerHTML = parseInt(baseSetAmountOwned.innerHTML) - 1;
            }
        }

        let fullSetAmount = document.getElementById('serie-fullset-amount');
        let baseSetAmount = document.getElementById('serie-baseset-amount');
        let foilsSetAmount = document.getElementById('serie-foils-amount');
        let promosSetAmount = document.getElementById('serie-promos-amount');

        setMeterSize('serie-fullset-amount-owned-meter', fullSetAmountOwned, parseInt(fullSetAmount.innerHTML));
        setMeterSize('serie-baseset-amount-owned-meter', baseSetAmountOwned, parseInt(baseSetAmount.innerHTML));
        setMeterSize('serie-foils-amount-owned-meter', foilSetAmountOwned, parseInt(foilsSetAmount.innerHTML));
        setMeterSize('serie-promos-amount-owned-meter', promoSetAmountOwned, parseInt(promosSetAmount.innerHTML));
    }
}

function filterData(serie, rarity, artist, language, herd) {
    let filteredCards = [];
    
    cardsJSON.forEach((card) => {
        let cardSerie = card.series.toLowerCase().replaceAll(" ", "");
        if ((serie == null || cardSerie == serie) &&
           ((rarity == null || card.rarity == rarity)) &&
           ((artist == null || getCardArtistID(card) == artist)))
           //((language !== null && language.series !== language) ||
           //((herd !== null && herd.series !== herd))
        {
            filteredCards.push(card);
        }
    });

    return filteredCards;

    function getCardArtistID(card)
    {
        for (let i = 0; i < artJSON.length; i++) {
            if (artJSON[i].id !== card.art) continue;

            for (let j = 0; j < artistsJSON.length; j++) {
                if (artistsJSON[j].id !== artJSON[i].artist) continue;
                return artistsJSON[j].id;
            }
        }

        return null;
    }
}

function orderData(orderingType, reversed, cards) {
    switch (orderingType){
        default: return orderPerNumber(cards, reversed);
        case 1: return orderPerAlphabet(cards, reversed);
    }

    function orderPerAlphabet(cards, reversed)
    {
        // TODO
        return cards;
    }

    function orderPerNumber(cards, reversed)
    {
        if (reversed == 1) {
            cards = cards.sort((a, b) => b.card_number - a.card_number);
        }
        else{
            cards = cards.sort((a, b) => a.card_number - b.card_number);
        }
        return cards;
    }

}

function getCardArtistName(card)
{
    for (let i = 0; i < artJSON.length; i++) {
        if (artJSON[i].id !== card.art) continue;

        for (let j = 0; j < artistsJSON.length; j++) {
            if (artistsJSON[j].id !== artJSON[i].artist) continue;
            return artistsJSON[j].artist_name;
        }
    }
}

initializePage();