'use strict';

const form = document.getElementById('generator-form');
const slider = document.getElementById('length');
const lengthValue = document.getElementById('length-value');
const passwordEl = document.getElementById('password');
const passwordBox = document.getElementById('password-box');
const copyBtn = document.getElementById('copy-btn');
const strengthEl = document.getElementById('strength');
const strengthText = document.getElementById('strength-text');

const STRENGTH_LABELS = ['', 'Too weak!', 'Weak', 'Medium', 'Strong'];
let copiedTimer;
let active_functions;

function randomChoice(array) {
    if (!array.length) return undefined;
    const randomIndex = Math.floor(Math.random() * array.length);
    return array[randomIndex];
}

function rand_lc() {
    return randomChoice(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm',
        'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'])
}

function rand_uc() {
    return randomChoice(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
        'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'])
}

function rand_num() {
    return randomChoice(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'])
}

function rand_sym() {
    return randomChoice(['!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '-', '_', '=', '+',
        '[', ']', '{', '}', ';', ':', ',', '.', '<', '>', '?', '/', '~'])
}

function generatePassword(option) {

    let password = ""

    const functions = {
        lowercase: [option.lowercase, rand_lc],
        uppercase: [option.uppercase, rand_uc],
        number: [option.numbers, rand_num],
        symbol: [option.symbols, rand_sym]
    }
    //functions obyektindən dəyəri true olan, yəni seçilən funksiyalar massivə yığılır.
    active_functions = []
    for (const [isActive, fn] of Object.values(functions)) {
        if (isActive) {
            active_functions.push(fn)
        }
    }
    //uzunluq və ya checkbox seçilmədiyi halda boş qaytarılır
    if (option.length === 0 || active_functions.length === 0) {
        return '';
    }
    /*
    Seçilmiş hər bir checkboxa uyğun funksiyanın ən azı bir dəfə çağırılması təmin olunur
    İstisna-->(şifrə element sayının seçilən checkbox sayından az olduğu hallar)
     */
    for (const fn of active_functions) {
        password += fn()
    }
    //Şifrə uzunluğu checkbox sayından kiçik olmadığı təqdirdə qalan elementlər təsadüfi şəkildə doldurulur.
    while (password.length < option.length) {
        password += randomChoice(active_functions)()
    }
    //Şifrə string tipindən massivə çevrilir.
    const chars = password.split('')
    //Fisher-Yates alqoritminin tətbiqi
    for (let i = chars.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    //Qarışdırılmış massiv ölçüyə uyğun kəsilərək stringə çevirilir.
    return chars.slice(0, option.length).join('')

}

function getStrength(password, active_functions) {
    if(password.length===0 || active_functions.length===0)return 0;
    let length_score = 0;
    let type_score = 0;
    switch(true){
        case 1<= password.length && password.length <=7: length_score=1
            break;
        case 8<= password.length && password.length <=11: length_score=2
            break;
        case 12<= password.length && password.length <=15: length_score=3
            break;
        case 16<= password.length && password.length <=20: length_score=4
            break;
    }
    if(password.length < active_functions.length){
        type_score = password.length
    }
    else{
        type_score = active_functions.length
    }
    let total_score = length_score + type_score
    switch(true){
        case total_score===2 || total_score===3: return 1
            break;
        case total_score===4 || total_score===5: return 2
            break;
        case total_score===6: return 3
            break;
        case total_score===7 || total_score===8: return 4
            break;
    }

}

/** Formdakı cari seçimləri obyekt kimi qaytarır. */
function getOptions() {
    const f = form.elements;
    return {
        length: Number(slider.value),
        uppercase: f.uppercase.checked,
        lowercase: f.lowercase.checked,
        numbers: f.numbers.checked,
        symbols: f.symbols.checked,
    };
}

/** Slider dəyişəndə rəqəmi və yaşıl doldurmanı yeniləyir. */
function updateSlider() {
    const {min, max, value} = slider;
    lengthValue.textContent = value;
    slider.style.setProperty('--fill', (value - min) / (max - min));
}

/** Şifrəni ekrana yazır ('' → placeholder görünür). */
function showPassword(password) {
    passwordEl.textContent = password;
    passwordBox.classList.remove('is-copied');
}

function showBackground(level) {
    const url = STRENGTH_GIFS[level];
    gifBackground.style.backgroundImage = url ? `url("${url}")` : 'none';
}

/** Güc göstəricisini yeniləyir (0..4). */
function showStrength(level) {
    strengthEl.dataset.level = level;
    strengthText.textContent = STRENGTH_LABELS[level] || '';
    showBackground(level);
}

/** Şifrəni panoya kopyalayıb "COPIED" yazısını 2 saniyə göstərir. */
async function copyPassword() {
    const password = passwordEl.textContent;
    if (!password) return;

    try {
        await navigator.clipboard.writeText(password);
    } catch {
        // clipboard API işləməyən mühitlər üçün ehtiyat üsul
        const tmp = document.createElement('textarea');
        tmp.value = password;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
    }

    passwordBox.classList.add('is-copied');
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => passwordBox.classList.remove('is-copied'), 2000);
}

function generate() {
    const options = getOptions();
    const password = generatePassword(options);
    showPassword(password);
    showStrength(password ? getStrength(password, active_functions) : 0);
}

slider.addEventListener('input', updateSlider);
copyBtn.addEventListener('click', copyPassword);
form.addEventListener('submit', (e) => {
    e.preventDefault();
    generate();
});

updateSlider();