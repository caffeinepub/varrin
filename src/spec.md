# Specification

## Summary
**Goal:** Build a complete water distribution ecosystem platform for VARRIN Water with separate interfaces for retailers, delivery partners, and admin, featuring OTP authentication, order management, delivery tracking, inventory control, and payment ledger systems.

**Planned changes:**
- Implement mobile OTP authentication for retailers and delivery partners
- Create retailer mobile interface with product catalog (1L, 500ml, 250ml bottles, 20L can), cart, checkout with multiple payment options including credit, and order tracking
- Build delivery partner mobile app with registration, order acceptance system, GPS routing, delivery confirmation with photo upload, and earnings tracking
- Develop admin web dashboard with inventory management, production tracking, retailer ledger system, payment tracking, and comprehensive analytics
- Enforce business rules: no returns after delivery, credit limits per retailer, automatic blocking of overdue accounts, and mandatory acceptance checkbox
- Implement vehicle-based delivery capacity logic (Bike: 3-5 crates, Scooty: 4-6 crates, Auto: 10-15 crates, Tempo/Pickup: 30-80 crates)
- Apply professional FMCG design theme with yellow and deep blue brand colors on white background

**User-visible outcome:** Retailers can browse products, place orders with multiple payment options, and track deliveries. Delivery partners can accept nearby orders, navigate with GPS, and track earnings. Admins can manage inventory, monitor all orders, track payments, view retailer ledgers, and analyze business performance through comprehensive dashboard analytics.
