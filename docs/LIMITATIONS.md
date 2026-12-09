# QRShield limitations

QRShield applies offline heuristics to QR payload text. It cannot verify the identity of a payee or determine whether a code is the original.

1. **No authoritative identity or QR verification.** The app does not contact a bank, merchant, payment network, or trusted registry. A copied QR code can carry the same payload as an original.
2. **No result proves a code genuine or fake.** “No indicators found” means the configured checks did not match. “Suspicious” means risk patterns were found, not that fraud is confirmed.
3. **Handle lists may be incomplete or outdated.** A listed UPI handle does not validate the specific account or payee.
4. **No merchant payees are preconfigured.** Look-alike checks only work when a trusted-payee list is supplied by a reliable source.
5. **A matching displayed name and UPI ID can still be deceptive.** The app cannot determine who controls an account.
6. **Amount limits are placeholders.** The regression suite checks that amounts at or below each configured threshold do not trigger the amount rule and amounts just above it do. These boundaries are implementation checks, not empirically calibrated limits.
7. **Regression metrics are synthetic, not real-world estimates.** The controlled corpus in `tests/riskCorpus.test.ts` has 7 labeled legitimate and 8 labeled suspicious payloads. It produces 1 false alarm out of 7 legitimate examples (SCEN-09, a merchant payment above the placeholder amount limit) and misses 0 of 8 suspicious examples. **This excludes SCEN-10, the known exact-copy case, which the engine rates as having no risk indicators. Counting SCEN-10, 1 of 9 suspicious examples (11.1%) is missed.** The sample is small, partly reuses built-in scenarios, and has developer-assigned labels; several cases were written to exercise specific rules. These rates must not be interpreted as expected real-world performance. Thresholds have not been changed based on this corpus because doing so would overfit synthetic examples.
8. **No human testing has been done.** The app has not been validated as effective at preventing harmful payments.
9. **Camera QR decoding runs locally via jsQR.** No banking API, payment rail, or live payment verification is integrated.
10. **History exists only in this browser.** The History screen lets you review records, export the currently visible filtered rows, and delete all local records. CSVs contain study metadata, decisions, timestamps, verdict/rule IDs, consent, and any explanation text, but not raw QR payloads or images. CSVs are unencrypted; review free-text before sharing. If browser storage is blocked, use browser site-data settings to remove inaccessible data.

Do not treat QRShield as the sole basis for making a payment. Confirm the recipient and amount independently using a trusted channel.
11. **Critical: an exact copy of a trusted payee's UPI ID is rated as having no risk indicators (SCEN-10).** The engine cannot tell a swapped QR from the real one when the data is identical. Verify the payee independently.
12. **Evidence so far covers students only.** Amount limits for employees, shop customers and merchants are assumptions and have not been checked with those users.