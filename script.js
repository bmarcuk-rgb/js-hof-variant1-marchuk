// --- ВЛАСНА БІБЛІОТЕКА ---

const customMap = (array, transformFn) => {
    let result = [];
    for (let item of array) result.push(transformFn(item));
    return result;
};

const customFilter = (array, conditionFn) => {
    let result = [];
    for (let item of array) {
        if (conditionFn(item)) result.push(item);
    }
    return result;
};

const customReduce = (array, reducerFn, initialValue) => {
    let accumulator = initialValue;
    for (let item of array) accumulator = reducerFn(accumulator, item);
    return accumulator;
};

const compose = (...functions) => (initialValue) => 
    functions.reduceRight((value, func) => func(value), initialValue);

const curry = (fn) => function curried(...args) {
    if (args.length >= fn.length) return fn.apply(this, args);
    return (...nextArgs) => curried.apply(this, args.concat(nextArgs));
};

const partial = (fn, ...fixedArgs) => (...remainingArgs) => fn(...fixedArgs, ...remainingArgs);

const memoize = (fn) => {
    const cache = new Map();
    return (...args) => {
        const key = args.toString();
        if (cache.has(key)) return { value: cache.get(key), isCached: true };
        const result = fn(...args);
        cache.set(key, result);
        return { value: result, isCached: false };
    };
};

// --- ВЗАЄМОДІЯ З ІНТЕРФЕЙСОМ ---

const display = (elementId, text) => {
    document.getElementById(elementId).innerText = `=> ${text}`;
};

// 1. Масиви
const salaries = [1200, 800, 3000, 1500, 950];
document.getElementById('runMap').onclick = () => 
    display('resArrays', JSON.stringify(customMap(salaries, s => Math.round(s * 1.1))));
document.getElementById('runFilter').onclick = () => 
    display('resArrays', JSON.stringify(customFilter(salaries, s => s > 1000)));
document.getElementById('runReduce').onclick = () => 
    display('resArrays', customReduce(salaries, (sum, val) => sum + val, 0) + ' USD');

// 2. Композиція
const trimSpaces = str => str.trim();
const toLower = str => str.toLowerCase();
const addHashtag = str => '#' + str.replace(/\s+/g, '_');
const processText = compose(addHashtag, toLower, trimSpaces);

document.getElementById('runCompose').onclick = () => 
    display('resCompose', processText("  JavaScript СИЛА  "));

// 3. Curry та Partial
const convertCurrency = (rate, amount) => (amount * rate).toFixed(2) + ' UAH';

const curriedConvert = curry(convertCurrency);
const usdToUah = curriedConvert(39.5); // Curry фіксація

const eurToUah = partial(convertCurrency, 42.0); // Partial фіксація

document.getElementById('runCurry').onclick = () => display('resCurry', usdToUah(100)); // 100 баксів
document.getElementById('runPartial').onclick = () => display('resCurry', eurToUah(50));  // 50 євро

// 4. Мемоізація
const fibonacci = (n) => {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
};
const smartFibonacci = memoize(fibonacci);

document.getElementById('runMemoCalc').onclick = () => {
    document.getElementById('resMemo').innerText = "ОБЧИСЛЕННЯ... (зачекайте 1-2 сек)";
    setTimeout(() => {
        const res = smartFibonacci(40);
        display('resMemo', `Результат: ${res.value} [Статус: Обчислено з нуля ⏳]`);
    }, 50);
};

document.getElementById('runMemoCache').onclick = () => {
    const res = smartFibonacci(40);
    if (res.isCached) {
        display('resMemo', `Результат: ${res.value} [Статус: ВЗЯТО З КЕШУ МИТТЄВО ⚡]`);
    } else {
        display('resMemo', "Спочатку натисніть синю кнопку для обчислення!");
    }
};