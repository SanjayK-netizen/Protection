# QRShield limitations

QRShield applies offline heuristics to QR payload text and offers a browser-local exact-payload comparison against manually saved references. It does not verify the identity of a payee or independently determine whether a code is original or fake.

1. **The reference list is not authoritative.** References are stored in the current browser and can be added or removed by anyone using it. There is no admin authentication, issuer signature, merchant registry, bank, or payment network connection.
2. **A local match does not prove authenticity.** “Exact payload match” means only that the decoded UPI parameters equal a locally saved reference. It does not prove who registered that reference or that the scanned physical QR is the original; an exact copy also matches.
3. **No result proves a code genuine or fake.** “No indicators found” means the configured risk checks did not match. “Not registered here” means no local reference matched. “Suspicious” means risk patterns were found, not that fraud is confirmed.
4. **Handle lists may be incomplete or outdated.** A listed UPI handle does not validate the specific account or payee.
5. **No merchant payees are preconfigured.** Look-alike checks only work when a trusted-payee list is supplied by a reliable source.
6. **A matching displayed name and UPI ID can still be deceptive.** The app cannot determine who controls an account.
7. **Amount limits are placeholders.** The regression suite checks that amounts at or below each configured threshold do not trigger the amount rule and amounts just above it do. These boundaries are implementation checks, not empirically calibrated limits.
8. **Regression metrics are synthetic, not real-world estimates.** The controlled corpus in `tests/riskCorpus.test.ts` has 7 labeled legitimate and 8 labeled suspicious payloads. It produces 1 false alarm out of 7 legitimate examples (SCEN-09, a merchant payment above the placeholder amount limit) and misses 0 of 8 suspicious examples. **This excludes SCEN-10, the known exact-copy case, which the engine rates as having no risk indicators. Counting SCEN-10, 1 of 9 suspicious examples (11.1%) is missed.** The sample is small, partly reuses built-in scenarios, and has developer-assigned labels; several cases were written to exercise specific rules. These rates must not be interpreted as expected real-world performance. Thresholds have not been changed based on this corpus because doing so would overfit synthetic examples.
9. **No human testing has been done.** The app has not been validated as effective at preventing harmful payments.
10. **Camera QR decoding runs locally via jsQR.** No banking API, payment rail, or live payment verification is integrated.
11. **History and QR references exist only in this browser.** History can be reviewed, exported, or deleted. QR references can be removed from Inspect. Browser storage may be cleared or blocked; CSV exports are unencrypted.

12. **Critical: SCEN-10 still has no risk indicators from the engine.** The local reference comparison can recognize a matching payload only after the genuine QR has first been verified independently and saved as a trusted reference. Without that trusted original, the reference check cannot help; even a match does not distinguish a genuine QR from an exact copy.
13. **Evidence so far covers students only.** Amount limits for employees, shop customers and merchants are assumptions and have not been checked with those users.
14. Payloads whose payee name or note contain a web link are flagged as Risky, so a genuine merchant whose name includes a web address may be flagged.

Do not treat QRShield as the sole basis for making a payment. Confirm the recipient and amount independently using a trusted channel.