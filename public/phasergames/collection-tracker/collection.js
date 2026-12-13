const apiLink = "http://78.154.103.53:12306/"; //"http://localhost:8080/";


let serieID = 0; // Default to Bella Silver
let language = 0; 
let rarity = null; // Default to All
let artist = null; // Default to All
let herd = null; // Default to All
let reversedOrdering = 0; // Default to normal order
let orderingType = 0; // Default to numbered order

let cards = [];

let rarityOptions = [];
let artistOptions = [];
let serieOptions = [];

let serieJSON;
let cardsJSON;
let artJSON;
let artistsJSON;

let currentPageType = 'serie';

// ----------- INIT --------
function initializeCollection(pageType)
{
    fetch(`${apiLink}cards/`)
    .then(res => res.json())
    .then(out => {
        console.log(out)
        cardsJSON = out;

        fetch(`${apiLink}artists/`)
        .then(res => res.json())
        .then(out => {
            console.log(out)
            artistsJSON = out;

            fetch(`${apiLink}arts/`)
            .then(res => res.json())
            .then(out => {
                console.log(out)
                artJSON = out;
                
                fetch(`${apiLink}series/`)
                .then(res => res.json())
                .then(out => {
                    console.log(out)
                    serieJSON = out;

                    currentPageType == pageType;

                    let viewSerieBtn = document.getElementById('view-serie-btn');
                    let viewArtistBtn = document.getElementById('view-artist-btn');

                    viewSerieBtn.onclick = (e) => {
                        currentPageType = "serie";
                        generateRarityFilter();
                        generateArtistFilter();
                        updateSerieFilter();  
                    }

                    viewArtistBtn.onclick = (e) => {
                        currentPageType = "artist";
                        generateRarityFilter();
                        generateSerieFilter();
                        updateArtistPage();  
                    }

                    if (pageType == "serie") {
                        generateRarityFilter();
                        generateArtistFilter();
                        updateSerieFilter();  
                    }
                    else if (pageType == "artist") {
                        serieID = -1;
                        generateRarityFilter();
                        generateArtistFilter();
                        generateSerieFilter();
                        updateArtistPage();  
                    }
                })
                .catch(err => console.log(err));
            })
            .catch(err => console.log(err));
        })
        .catch(err => console.log(err));
    })
    .catch(err => console.log(err));
}

function updateSeriePage()
{
    let artistDesc = document.getElementById("artist-info");
    let serieDesc = document.getElementById("series-info");
    let serieSelector = document.getElementById("series-selector");
    let nextBtn = document.getElementById("next-serie-btn");
    let prevBtn = document.getElementById("prev-serie-btn");

    artistDesc.style.display = 'none';
    serieDesc.style.display = 'flex';

    serieSelector.style.display = 'none';

    nextBtn.style.display = 'flex';
    prevBtn.style.display = 'flex';

    let cards = filterData()
    cards = orderData(cards);

    initializeSerieData();
    initializeCardsData(cards); 
}

function updateArtistPage()
{
    let artistDesc = document.getElementById("artist-info");
    let serieDesc = document.getElementById("series-info");
    let serieSelector = document.getElementById("series-selector");
    let nextBtn = document.getElementById("next-serie-btn");
    let prevBtn = document.getElementById("prev-serie-btn");

    serieID = -1;

    artistDesc.style.display = 'flex';
    serieDesc.style.display = 'none';

    serieSelector.style.display = 'block';

    nextBtn.style.display = 'none';
    prevBtn.style.display = 'none';

    let cards = filterData()
    cards = orderData(cards);

    initializeCardsData(cards); 
}

function initializeSerieData()
{
    if (serieID == -1) {
        serieID = 0;
    }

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
            generateRarityFilter(true)
            generateArtistFilter(true);
            updateSeriePage();
        }

    let prevBtn = document.getElementById("prev-serie-btn");
    let prevSerie = serieID - 1;
    if (prevSerie < 0)
        prevSerie = serieJSON.length - 1;
    prevBtn.innerHTML = `<b>(<i>${serieJSON[prevSerie].series_name}</i>) Previous</b>`;
    prevBtn.onclick = (e) => 
        { 
            serieID = prevSerie;
            generateRarityFilter(true)
            generateArtistFilter(true);
            updateSeriePage();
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

        // Main card
        let cardDiv = document.createElement('div');
        container.appendChild(cardDiv);
        let cardImg = document.createElement('img');
        cardDiv.appendChild(cardImg);
        let br = document.createElement('br');
        cardDiv.appendChild(br);

        // Have checkbox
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

        // Card image
        cardImg.src = `https://bellasara.wiki.gg/images/${out[i].card_image}`
        cardImg.style.cursor = 'pointer';
        cardImg.onclick = (e) => {
            window.open(`https://bellasara.wiki.gg/images/${out[i].card_image}`, '_blank').focus();
        }
        cards.push(cardDiv);
    }

    // Handle the stats
    setTotalAmount('serie-fullset-amount', "full", base, foil, promo);
    setTotalAmount('serie-baseset-amount', "base", base, foil, promo);
    setTotalAmount('serie-foils-amount', "foil", base, foil, promo);
    setTotalAmount('serie-promos-amount', "promo", base, foil, promo);

    onHaveCheckboxChanged(null, null, false, false, true);
    
    function setTotalAmount(id, statType, baseAmount, foilAmount, promoAmount)
    {
        let setAmount = document.getElementById(id);
        if ((statType == "full" && ((foilAmount == 0 && promoAmount == 0) || (baseAmount + foilAmount + promoAmount == foilAmount || baseAmount + foilAmount + promoAmount == promoAmount))) ||
            (statType == "base" && baseAmount == 0) ||
            (statType == "promo" && promoAmount == 0) ||
            (statType == "foil" && foilAmount == 0)) {
            // There's none of this type of cards
            setAmount.parentElement.parentElement.style.display = 'none';
        }
        else{
            setAmount.parentElement.parentElement.style.display = 'flex'
            setAmount.innerHTML = statType == "full" ? baseAmount + foilAmount + promoAmount : 
                                  statType == "base" ? baseAmount :
                                  statType == "promo" ? promoAmount :
                                  statType == "foil" ? foilAmount : 0;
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

    function onHaveCheckboxChanged(checkbox, cardImg, isPromo, isFoil, reset = false)
    {
        let fullSetAmountOwned = document.getElementById('serie-fullset-amount-owned');
        let baseSetAmountOwned = document.getElementById('serie-baseset-amount-owned');
        let foilSetAmountOwned = document.getElementById('serie-foils-amount-owned');
        let promoSetAmountOwned = document.getElementById('serie-promos-amount-owned');

        if (reset) {
            fullSetAmountOwned.innerHTML = 0;
            baseSetAmountOwned.innerHTML = 0;
            foilSetAmountOwned.innerHTML = 0;
            promoSetAmountOwned.innerHTML = 0;
        }
        else{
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

// ----------- FILTERS --------
function filterData() {
    let filteredCards = [];
    
    cardsJSON.forEach((card) => {
        let cardSerie = card.series.replaceAll(" ", "");
        if ((serieID == -1 || cardSerie == serieJSON[serieID].id) &&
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

function generateRarityFilter(resetRarity = false, fromArtist = false)
{
    let dropdown = document.getElementById('rarity-selector');
    let artistDropdown = document.getElementById('artist-selector');

    oldRarity = (resetRarity) ? "" : dropdown.value;

    for (let i = rarityOptions.length - 1; i >= 0; i--) {
        rarityOptions[i].remove();
    }

    let foundRarities = [];
    cardsJSON.forEach((card) => {
        if ((serieID == -1 || card.series.replaceAll(" ", "") == serieJSON[serieID].id) && !foundRarities.includes(card.rarity)) {
            if (!fromArtist || artistDropdown.value == "") {
                foundRarities.push(card.rarity);
            }
            else {
                artJSON.forEach((art) => {
                    if (card.art == art.id) {
                        artistsJSON.forEach((artist) => {
                            if ((art.artist == artist.id || artist.artist_name.includes(art.artist)) && artist.id == artistDropdown.value){
                                foundRarities.push(card.rarity);
                            }
                        })
                    }
                })
            }
        }
    })

    foundRarities.forEach((rarity) => {
        let option = document.createElement('option');
        option.value = rarity;
        option.innerHTML = getRarityFromIndex(rarity);
        dropdown.appendChild(option);
        rarityOptions.push(option);

        if (rarity == oldRarity)
            dropdown.value = rarity;
    })

    if (dropdown.value != oldRarity){
        dropdown.value = "";
    }

    if (!fromArtist)
        updateRarityFilter();

    function getRarityFromIndex(index)
    {
        switch (index) {
            default:
            case 1: return "Common";
            case 2: return "Rare";
            case 3: return "Regular";
            case 4: return "Foil";
            case 5: return "Promo";
            case 6: return "Foil Promo";
            case 7: return "Jumbo Card";
            case 8: return "Lenticular";
            case 9: return "Sticker";
            case 10: return "Tattoo";
            case 11: return "Game Card";
            case 12: return "Horseshoe Card";
        };
    }
}

function generateArtistFilter(resetArtist = false, fromRarity = false)
{
    let rarityDropdown = document.getElementById('rarity-selector');
    let dropdown = document.getElementById('artist-selector');

    oldArtist = (resetArtist) ? "" : dropdown.value;

    for (let i = artistOptions.length - 1; i >= 0; i--) {
        artistOptions[i].remove();
    }

    let foundArt = [];
    let foundArtists = [];
    cardsJSON.forEach((card) => {
        if ((serieID == -1 || card.series.replaceAll(" ", "") == serieJSON[serieID].id) &&
           ((fromRarity && (rarityDropdown.value == "" || rarityDropdown.value == card.rarity)) || !fromRarity) &&
            !foundArt.includes(card.art)) {
            foundArt.push(card.art);
        }
    })

    foundArt.forEach((horseArt) => {
        artJSON.forEach((art) => {
            if (horseArt == art.id) {
                artistsJSON.forEach((artist) => {
                    if ((art.artist == artist.id || artist.artist_name.includes(art.artist)) && !foundArtists.includes(artist)){
                        foundArtists.push(artist);
                    }
                })
            }
        })
    })

    foundArtists.forEach((artist) => {
        let option = document.createElement('option');
        option.value = artist.id;
        option.innerHTML = artist.artist_name;
        dropdown.appendChild(option);
        artistOptions.push(option);

        if (artist.id == oldArtist) {
            dropdown.value = artist.id;
        }
    })

    if (dropdown.value != oldArtist){
        dropdown.value = "";
    }

    if (!fromRarity)
        updateArtistFilter();
}

function generateSerieFilter(resetSerie = false, fromRarity = false)
{
    // TODO
}

function updateRarityFilter()
{
    let dropdown = document.getElementById('rarity-selector');
    rarity = dropdown.value;
    if (rarity == "") {
        rarity = null;
    }
    generateArtistFilter(false, true);
    (currentPageType == "serie") ? updateSeriePage() : updateArtistPage();
}

function updateArtistFilter()
{
    let dropdown = document.getElementById('artist-selector');
    artist = dropdown.value;
    if (artist == "")
        artist = null;

    generateRarityFilter(false, true);
    (currentPageType == "serie") ? updateSeriePage() : updateArtistPage();
}

function updateSerieFilter()
{
    let dropdown = document.getElementById('series-selector');
    serieID = dropdown.value;
    if (serieID == "")
        serieID = -1;

    //generateRarityFilter(false, true);
    //(currentPageType == "serie") ? updateSeriePage() : updateArtistPage();
}

// ----------- ORDER --------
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

function updateReverseOrder()
{
    let checkbox = document.getElementById('reverse-selector');
    reversedOrdering = (checkbox.checked) ? 1 : 0;
    updatePage();
}

// ----------- UTILS --------


