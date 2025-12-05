import "./style.css";

//Root && Els

type ActiveAddOns = "addWindows" | "addAppliances" | "addEco";
const VALID_ADDONS = ["addWindows", "addAppliances", "addEco"];
type FrequencyPerWk = "1" | "3" | "5";
const VALID_FREQ = ["1", "3", "5"];

interface Frequency {
  element: HTMLInputElement;
  value: FrequencyPerWk;
}
interface AddOns {
  element: HTMLInputElement;
  value: ActiveAddOns;
}

interface Elements {
  root: HTMLDivElement;
  slider: HTMLInputElement;
  frequency: Readonly<Frequency>[];
  addOns: Readonly<AddOns>[];
  dataOutputs: {
    pricePerVisit: HTMLDivElement;
    monthlyTotal: HTMLDivElement;
    timePerVisit: HTMLDivElement;
  };
}

function initElements(): Readonly<Elements> {
  const root = document.querySelector<HTMLDivElement>(
    '[data-widget="quote-calculator"]'
  );
  if (!root) throw new Error('Missing [data-widget="quote-calculator"]');

  const slider = root.querySelector<HTMLInputElement>(
    '[data-els="sqft-slider"]'
  );
  if (!slider) throw new Error('Missing [data-els="sqft-slider"]');

  const frequencyNodes = root.querySelectorAll<HTMLInputElement>(
    'input[name="frequency"]'
  );
  const addOnsNodes = root.querySelectorAll<HTMLInputElement>(
    'input[name="add-on"]'
  );

  const frequency: Frequency[] = Array.from(frequencyNodes).map((el) => {
    const rawValue = el.value;
    if (!VALID_FREQ.includes(rawValue)) {
      throw new Error(`Invalid Frequency value found: ${rawValue}`);
    }

    const value = rawValue as FrequencyPerWk;

    return {
      element: el,
      value: value,
    };
  });

  const addOns: AddOns[] = Array.from(addOnsNodes).map((el) => {
    const rawValue = el.value;
    if (!VALID_ADDONS.includes(rawValue)) {
      throw new Error(`Invalid Frequency value found: ${rawValue}`);
    }
    const value = rawValue as ActiveAddOns;

    return {
      element: el,
      value: value,
    };
  });

  const pricePerVisit = root.querySelector<HTMLDivElement>(
    '[data-output="price-per-visit"]'
  );
  const monthlyTotal = root.querySelector<HTMLDivElement>(
    '[data-output="monthly-total"]'
  );
  const timePerVisit = root.querySelector<HTMLDivElement>(
    '[data-output="time-per-visit"]'
  );
  if (!pricePerVisit || !monthlyTotal || !timePerVisit)
    throw new Error("Missing Output");

  const dataOutputs = {
    pricePerVisit,
    monthlyTotal,
    timePerVisit,
  };
  return {
    root,
    slider,
    frequency,
    addOns,
    dataOutputs,
  };
}
const els: Elements = initElements();

//State
interface State {
  sqft: number;
  frequency: FrequencyPerWk;
  activeAddOns: ActiveAddOns[];
}

const state: State = {
  sqft: 2750,
  frequency: "5",
  activeAddOns: [],
};
//Utilities && Logic

interface OutputModel {
  pricePerVisitOut: number;
  monthlyTotalOut: number;
  timePerVisitOut: number;
}

function calc(input: State): OutputModel {
  const wksPerMonth = 4.33;
  const sqftPerHour = 500;
  const pricePerHour = 50;

  let addOnPctIncrease = 1;
  input.activeAddOns.forEach((item) => {
    if (item === "addWindows") {
      addOnPctIncrease += 0.15;
    } else if (item === "addAppliances") {
      addOnPctIncrease += 0.25;
    } else if (item === "addEco") {
      addOnPctIncrease += 0.05;
    }
  });

  const rawTimePerVisit = input.sqft / sqftPerHour;
  const rawPricePerVisit = rawTimePerVisit * pricePerHour * addOnPctIncrease;
  const rawMonthlyTotal =
    rawPricePerVisit * parseInt(input.frequency) * wksPerMonth;

  const pricePerVisitOut = Math.ceil(rawPricePerVisit);
  const monthlyTotalOut = Math.ceil(rawMonthlyTotal);
  const timePerVisitOut = Math.ceil(rawTimePerVisit);
  return {
    pricePerVisitOut,
    monthlyTotalOut,
    timePerVisitOut,
  };
}

function updateSlider(input: string): void {
  state.sqft = parseInt(input);
  const model = calc(state);
  render(model);
}

function updateFrequency(input: FrequencyPerWk): void {
  if (state.frequency === input) return;
  state.frequency = input;
  const model = calc(state);
  render(model);
}

function updateAddons(el: AddOns): void {
  if (el.element.checked) {
    if (!state.activeAddOns.includes(el.value)) {
      state.activeAddOns.push(el.value);
    }
  } else {
    state.activeAddOns = state.activeAddOns.filter(
      (value) => el.value !== value
    );
  }
  console.log(state);
  const model = calc(state);
  render(model);
}

//figure out outputs, and make sure flow of data is smooth
//Render

function render(values: OutputModel): void {
  els.dataOutputs.pricePerVisit.innerText = `$${values.pricePerVisitOut}`;
  els.dataOutputs.monthlyTotal.innerText = `$${values.monthlyTotalOut}`;
  els.dataOutputs.timePerVisit.innerText = `${values.timePerVisitOut} hour`;
}

//Wiring & init

function bind(): void {
  els.slider.addEventListener("input", () => {
    updateSlider(els.slider.value);
  });

  els.frequency.forEach((el) => {
    el.element.addEventListener("click", () => {
      updateFrequency(el.value);
    });
  });

  els.addOns.forEach((el) => {
    el.element.addEventListener("change", () => {
      updateAddons(el);
    });
  });
}

function init(): void {
  bind();
  const model = calc(state);
  render(model);
}

init();
