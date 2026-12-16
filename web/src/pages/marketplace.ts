const model = document.querySelector<HTMLElement>("#calculator")!;
const fields = Array.from(model.querySelectorAll("input"));
const result = model.querySelector("output")!;
const format = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

function updateModel() {
  if (fields.some(field => !field.validity.valid)) {
    result.value = "Check all four amounts. Commission must be between 0 and 100%.";
    return;
  }
  const [basket, commission, variable, fixed] = fields.map(field => field.valueAsNumber);
  // Round the commission to paise before subtracting per-order costs.
  const contribution = Math.round(basket * commission) - Math.round(variable * 100);
  if (contribution <= 0) {
    result.value = "Each order leaves ₹0 or less. Check your commission and cost per order.";
    return;
  }
  const orders = Math.ceil(Math.round(fixed * 100) / contribution);
  result.value = `₹${format.format(contribution / 100)} left per order. You need ${format.format(orders)} completed ${orders === 1 ? "order" : "orders"} a month.`;
}

model.addEventListener("input", updateModel);
updateModel();
