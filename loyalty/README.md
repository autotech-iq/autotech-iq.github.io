# Loyalty card, by AUTO TECH

Digital loyalty cards for many stores: one card per store, one customer account for all of them.
Plain HTML, CSS and JavaScript with no build step.

There is one address and one sign-in for everyone: a phone number and a PIN. The server knows whose account it is and the app opens that person's side.

| Who | How the account is made |
|---|---|
| Customer | Signs up with a phone number and a 6-digit PIN |
| Store manager | AUTO TECH adds them with the store, and gives them a temporary PIN |
| Cashier | The manager adds them, and gives them a temporary PIN |
| AUTO TECH team | An admin adds them. PINs have 8 digits or more |

A temporary PIN lasts 7 days and must be changed at the first sign-in. `cashier.html`, `manager.html` and `company.html` only lead to the same page.

## How it fits together

- `js/live.js` connects the pages to the server. Balances, permissions, one-time codes and attempt limits are all decided there, never on the device.
- The key in `js/live.js` is a publishable key and is meant to be public. No secret belongs in this folder.
- `js/data.js` holds the card looks, `js/art.js` the icons and codes, `js/app.js` the shared parts and router.
- `js/screens.js` and `js/motion.js` are the customer's screens, `js/till.js` the cashier's, `js/boss.js` the manager's, `js/hq.js` the company's, `js/access.js` the sign-in screens.

## Codes

- Store poster: `#join-` and the store's 6 characters. It never changes, so a printed poster keeps working after the card is edited.
- Reward voucher: works once, for 10 minutes.

## A design for one store

Put the picture (1200 by 741, no writing) in `img/designs/` and add an entry to `DESIGNS` in `js/data.js` with its colours, lettering and mark. A picture can also be uploaded from the store form.

## How a card counts

Each store counts either points from the amount paid or a number of orders. AUTO TECH chooses when adding the store, and it locks once customers hold the card.

## Licences

Fonts are under the SIL Open Font License. `js/vendor-qrcode.js` is qrcode-generator by Kazuhiko Arase, MIT. `js/vendor-jsqr.js` is jsQR, Apache 2.0.
