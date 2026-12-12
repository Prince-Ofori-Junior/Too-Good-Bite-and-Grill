(() => {
  const dialog = document.createElement("dialog");
  dialog.className = "cart-action-dialog";
  dialog.setAttribute("aria-labelledby", "cartActionTitle");
  dialog.setAttribute("aria-describedby", "cartActionMessage");
  dialog.innerHTML = `
    <div class="cart-action-dialog-content">
      <span class="cart-action-check" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="m9.2 16.2-4-4-1.4 1.4 5.4 5.4L20.5 7.7l-1.4-1.4z"/></svg>
      </span>
      <p class="cart-action-eyebrow">ADDED TO YOUR ORDER</p>
      <h2 id="cartActionTitle">What would you like to do next?</h2>
      <p id="cartActionMessage" class="cart-action-message">Your item is in the order bag. Keep browsing or continue to checkout.</p>
      <div class="cart-action-buttons">
        <button class="cart-action-continue" type="button" data-cart-dialog-continue>Continue shopping</button>
        <button class="cart-action-checkout" type="button" data-cart-dialog-checkout>Checkout <span aria-hidden="true">&#8594;</span></button>
      </div>
    </div>
  `;
  document.body.append(dialog);

  const message = dialog.querySelector("#cartActionMessage");
  const continueButton = dialog.querySelector("[data-cart-dialog-continue]");
  const checkoutButton = dialog.querySelector("[data-cart-dialog-checkout]");

  document.addEventListener("cart:item-added", event => {
    const itemName = event.detail?.name;
    message.textContent = itemName
      ? `${itemName} is in your order bag. Keep browsing or continue to checkout.`
      : "Your item is in the order bag. Keep browsing or continue to checkout.";

    if (!dialog.open) dialog.showModal();
  });

  continueButton.addEventListener("click", () => dialog.close("continue"));
  checkoutButton.addEventListener("click", () => {
    dialog.close("checkout");
    const checkout = document.querySelector("#checkout");
    if (checkout) checkout.click();
    else document.querySelector("#cartOpen")?.click();
  });
})();
