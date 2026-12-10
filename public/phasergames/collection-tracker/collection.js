let serieID = 0; // Default to Bella Silver
let language = 0; 
let rarity = null; // Default to All
let artist = null; // Default to All
let herd = null; // Default to All
let reversedOrdering = 0; // Default to normal order
let orderingType = 0; // Default to numbered order

let cards = [];

let serieJSON;
let cardsJSON;
let artJSON;
let artistsJSON;

function initializePage()
{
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
                
                fetch("http://78.154.103.53:12306/series")
                .then(res => res.json())
                .then(out => {
                    console.log(out)
                    serieJSON = out;
                    
                    updatePage();
                })
                .catch(err => console.log(err));
            })
            .catch(err => console.log(err));
        })
        .catch(err => console.log(err));
    })
    .catch(err => console.log(err));
}

function updatePage()
{
    let cards = filterData()
    cards = orderData(cards);

    initializeSerieData();
    initializeCardsData(cards); 
}

// Query Serie
function initializeSerieData()
{
    // Setup the Serie UI based on db data
    let serieHeaderLink = document.getElementById("serie-wiki-link");
    serieHeaderLink.href = `https://bellasara.wiki.gg/wiki/${serieJSON[serieID].wiki_link}`;
    serieHeaderLink.innerHTML = serieJSON[serieID].series_name;

    let serieReleaseDate = document.getElementById("serie-release-date");
    if (serieJSON[serieID].release_date == null)
        serieReleaseDate.parentElement.style.display = 'none';
    else
        serieReleaseDate.innerHTML = formatReleaseDate(serieJSON[serieID].release_date, serieJSON[serieID].month_known);

    let serieReleaseCountries = document.getElementById("serie-release-countries");
    if (serieJSON[serieID].release_countries == "")
        serieReleaseCountries.parentElement.style.display = 'none';
    else
        serieReleaseCountries.innerHTML = serieJSON[serieID].release_countries;

    let serieDescription = document.getElementById("serie-description");
    serieDescription.innerHTML = serieJSON[serieID].desc_text;

    let serieLogo = document.getElementById("serie-logo");
    serieLogo.src = `./images/series/${serieJSON[serieID].id}.png`;

    let nextBtn = document.getElementById("next-serie-btn");
    let nextSerie = serieID + 1;
    if (nextSerie >= serieJSON.length)
        nextSerie = 0;
    nextBtn.innerHTML = `<b>Next (<i>${serieJSON[nextSerie].series_name}</i>)</b>`;
    nextBtn.onclick = (e) => 
        { 
            serieID = nextSerie;
            updatePage();
        }

    let prevBtn = document.getElementById("prev-serie-btn");
    let prevSerie = serieID - 1;
    if (prevSerie < 0)
        prevSerie = serieJSON.length - 1;
    prevBtn.innerHTML = `<b>Previous (<i>${serieJSON[prevSerie].series_name}</i>)</b>`;
    prevBtn.onclick = (e) => 
        { 
            serieID = prevSerie;
            updatePage();
        }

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

function filterData() {
    let filteredCards = [];
    
    cardsJSON.forEach((card) => {
        let cardSerie = card.series.replaceAll(" ", "");
        if ((serieID == null || cardSerie == serieJSON[serieID].id) &&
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

function orderData(cards) {
    switch (orderingType){
        default: return orderPerNumber(cards);
        case 1: return orderPerAlphabet(cards);
    }

    function orderPerAlphabet(cards)
    {
        // TODO
        return cards;
    }

    function orderPerNumber(cards)
    {
        if (reversedOrdering == 1) {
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

function updateRarityFilter()
{
    let dropdown = document.getElementById('rarity-selector');
    rarity = dropdown.value;
    if (rarity == "")
        rarity = null;
    updatePage();
}

function updateArtistFilter()
{
    let dropdown = document.getElementById('artist-selector');
    artist = dropdown.value;
    if (artist == "")
        artist = null;
    updatePage();
}

function updateReverseFilter()
{
    let checkbox = document.getElementById('reverse-selector');
    reversedOrdering = (checkbox.checked) ? 1 : 0;
    updatePage();
}

initializePage();