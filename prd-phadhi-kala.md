# PRD: PhadiKala - Artist Discovery & Booking Platform

## 1. Product Overview
PhadiKala is a web platform that showcases artists and allows users to discover, book, and connect with artists for services. The website should closely match the current one-page design style and feel, but be expanded into a real working web application.

The platform will focus on artists from Uttarakhand and will highlight local culture, heritage, and traditional art forms.

## 2. Goal
Create a modern, visually appealing website that:
- reflects the same design style as the current concept,
- allows users to browse artists,
- allows artists to register themselves,
- enables bookings from the website,
- provides an artist dashboard for managing bookings,
- includes user login and account access.

## 3. Core Users
### 3.1 Visitor / Customer
A person who visits the website to:
- explore artists,
- view artist profiles,
- book an artist,
- create an account/login.

### 3.2 Artist
A person who wants to:
- register as an artist,
- create a profile,
- receive bookings,
- manage bookings from a dashboard.

### 3.3 Admin
A person who manages:
- artist approvals,
- user accounts,
- bookings,
- site content.

## 4. Main Pages
### 4.1 Home Page
The homepage should follow the same visual design as the current concept.

Required sections:
- Hero section with strong branding
- Featured artists section
- About section
- Book now / Explore artists CTA
- Navbar with Login button

### 4.2 About Page
This page should tell the story of Uttarakhand culture, traditions, art, and heritage.

Content should include:
- introduction to Uttarakhand culture,
- traditional art and craft heritage,
- local lifestyle and values,
- why the platform exists.

### 4.3 Become an Artist Page
This page should allow artists to register themselves.

Required fields:
- Full name
- Email
- Phone number
- Artist category / art form
- Location
- Short bio
- Profile image
- Portfolio links (optional)
- Password / account creation

After submission:
- artist account is created,
- profile is saved,
- artist is sent for approval (if approval flow is used),
- confirmation message is shown.

### 4.4 Browse Artists Page
This page should display all approved artists.

Each artist card should include:
- name
- photo
- art form
- location
- short bio
- rating / reviews (if available)
- Book button

### 4.5 Artist Dashboard
After login, artists should see their own dashboard.

Dashboard features:
- profile overview
- booked requests
- upcoming bookings
- booking status updates
- manage profile information

### 4.6 Booking Flow
When a user clicks the Book button:
- booking request is created,
- request is shown in the artist dashboard,
- user receives confirmation.

Booking should include:
- artist name
- user name/email
- booking date/time
- service details / message
- status: pending / accepted / completed / cancelled

## 5. Navbar & Authentication
### 5.1 Navbar
The navbar should include:
- Home
- About
- Browse Artists
- Become an Artist
- Login

### 5.2 Login Button Behavior
When a user clicks Login, two options should appear:
- Become an Artist
- Browse Artists

This should make the login experience smoother and guide users to key actions.

## 6. Functional Requirements
### 6.1 User Registration / Login
- Users can register and login
- Artists can register separately as artist accounts
- Users can access their dashboard based on role

### 6.2 Artist Registration
- Artists can self-register from the website
- Admin can approve or reject registrations
- Approved artists appear on the Browse Artists page

### 6.3 Booking System
- Users can book an artist
- Booking requests are stored in the database
- Artists can view bookings in their dashboard
- Booking status can be updated

### 6.4 Content Pages
- About page must communicate Uttarakhand culture and traditions
- Website must be visually consistent with the current design concept

## 7. User Stories
- As a visitor, I want to view artists and book them easily.
- As an artist, I want to register myself and manage bookings.
- As a user, I want to login and access relevant actions quickly.
- As a customer, I want to see my booking request reflected in the artist dashboard.
- As a visitor, I want to learn about Uttarakhand culture through the website.

## 8. Design Requirements
- Keep the same overall look and style as the existing concept
- Use a clean, modern, elegant layout
- Highlight cultural identity and artistic appeal
- Make the booking flow simple and intuitive
- Ensure the website is mobile-friendly

## 9. Technical Scope (MVP)
The first version should include:
- homepage
- about page
- artist registration form
- browse artists page
- login/register system
- booking request system
- artist dashboard
- admin panel for basic approval and booking management

## 10. Success Metrics
- artists can successfully register themselves
- users can book artists without confusion
- artists can see booking requests in their dashboard
- visitors can understand the brand and cultural story
- increased engagement on artist profile pages

## 11. Future Enhancements
- payment integration
- reviews and ratings
- chat between customer and artist
- artist availability calendar
- multilingual support

## 12. Final Notes
This PRD should serve as the base blueprint for building the real website. The design should stay close to the current concept, while adding functional features for artists, users, bookings, and authentication.
