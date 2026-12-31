window.SITE = {
  host: "mattcreatesugc.com",
  email: "mattcreatesugc1@gmail.com",
  formEndpoint: "https://api.web3forms.com/submit",
  formKey: "11e47114-3f0e-4da0-8e05-362854e8d8f2",   // Web3Forms key, public by design. Delivers to the email above.
  goatcounter: "",      // GoatCounter site code, e.g. "mattcreatesugc". Blank = no tracking.
  // Where each product button goes. The Playbook has its own page, which links to checkout.
  // A product with a blank link stays hidden on the live site and shows as "not on sale yet" in previews.
  shop: {
    playbook: "/Fiverrguide/",
    pack: "https://payhip.com/b/xgG5e",
    site: "",
  },
  // Tick box on the Playbook page that adds the templates to the order.
  // key = the code at the end of the templates' Payhip link (payhip.com/b/KEY). Blank = no tick box.
  addon: { playbookKey: "gHyRT", key: "xgG5e", price: "$5", normally: "$9", total: "$23.95", withCode: "$18.95" },
  // Offer on /thank-you/, the page Playbook buyers see after checkout. These prices don't follow Payhip.
  // code = a coupon to show under the button. Blank = no code line.
  toolkit: { url: "https://payhip.com/b/92pUu", price: "$29.25", normally: "$39", code: "" },
};
