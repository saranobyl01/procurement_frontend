# Procurement Hub

Frontend Product Specification (FPS)

Project Overview

Develop a responsive, role-based web application for an AI-powered procurement platform that enables buyers and suppliers to manage procurement workflows through a centralized interface. The frontend will consume REST APIs exposed by the FastAPI backend.





Technology Stack

Framework: Next.js (App Router)

Language: TypeScript

UI Library: React

Styling: Tailwind CSS

Components: shadcn/ui

Icons: Lucide React

State Management: Zustand

Data Fetching: TanStack Query

Forms: React Hook Form + Zod

Charts: Recharts

HTTP Client: Axios

Notifications: Sonner





User Roles

Buyer

Supplier

Admin

Frontend access shall be controlled using role-based route protection.





Authentication

Features

Email Login

Google Login

Forgot Password

JWT Authentication

Protected Routes

Session Management

Logout





Core Modules

1. Buyer Dashboard

Displays:

Dashboard Summary

Active Suppliers

Pending RFQs

Purchase Orders

Shipments

Inventory Overview

Recent Activity





2. Supplier CRM

Features:

Supplier Listing

Add Supplier

Edit Supplier

Delete Supplier

Search

Filter

Favorite Suppliers





3. RFQ Management

Features:

Create RFQ

Edit RFQ

View RFQs

Send RFQ

RFQ Status Tracking

Compare Supplier Responses

Statuses:

Draft

Sent

Viewed

Responded

Closed





4. Quotations

Features:

Upload Quotation

View Quotations

Compare Quotations

Download PDF





5. Purchase Orders

Features:

Create Purchase Order

View Orders

Track Status

Statuses:

Draft

Sent

Accepted

In Production

Shipped

Delivered

Closed





6. Shipment Tracking

Features:

Shipment List

Shipment Details

Status Timeline

Statuses:

Preparing

Picked Up

At Port

In Transit

Customs

Delivered





7. Inventory

Features:

Inventory List

Stock Levels

Incoming Stock

Reserved Stock

Reorder Alerts





8. Document Management

Supported Files:

PDF

JPG

PNG

DOCX

XLSX

Categories:

Purchase Orders

Quotations

Invoices

Certificates

Packing Lists

Inspection Reports

Features:

Upload

Download

Preview

Delete





9. Supplier Portal

Features:

Company Profile

Product Catalog

Buyer Management

RFQs

Orders

Messages





10. AI Features

AI Email Generator

AI Quote Comparison

AI Procurement Summary





11. Subscription

Plans:

Starter

Growth

AI Pro

Features:

Current Plan

Upgrade Plan

Billing History

Stripe Checkout Integration





12. Notifications

RFQ Notifications

Purchase Order Updates

Shipment Updates

System Notifications





UI Requirements

Fully Responsive

Mobile Friendly

Accessible Components

Dark Mode Support

Loading Skeletons

Empty States

Error States

Confirmation Dialogs

Toast Notifications





Navigation

Primary Navigation

Dashboard

Suppliers

RFQs

Quotations

Purchase Orders

Shipments

Inventory

Documents

AI

Subscription

Settings

Secondary Navigation

User Profile

Notifications

Logout





API Integration

The frontend shall communicate exclusively with FastAPI REST APIs using JWT authentication.

Responsibilities:

Token Management

API Error Handling

Request Retry

Pagination

Search

Filtering

File Uploads





Performance Requirements

Initial page load under 2 seconds

Lazy loading for heavy pages

Route-based code splitting

Optimized image loading

Client-side caching

Debounced search inputs





Deliverables

Responsive Next.js application

Reusable component library

Role-based dashboard interfaces

API integration layer

Authentication flow

Production-ready frontend


go through this Frontend Product Specification and get an understanding of what you are about to build, feel free to ask me if you have any doubts or clarifications

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/38c59469-8c81-48e7-80d5-4607dab9994e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
