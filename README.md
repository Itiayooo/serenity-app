# Grand Azure Mobile

React Native (Expo) client for the Grand Azure hotel booking API.

## Features
- Register, login, token kept in secure storage
- Room list and details with image carousel
- Date and guest picker with availability check
- Paystack test payment and in-app receipt
- My bookings with cancel

## Stack
Expo, React Native, Expo Router, TypeScript, Paystack WebView

## Run
npm install
Create .env with EXPO_PUBLIC_PAYSTACK_KEY=pk_test_xxx
npx expo start

Backend: Node, Express, MongoDB (separate repo)