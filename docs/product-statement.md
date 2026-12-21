# CV Creator Studio - Product Statement


## Introduction

The document's purpose is to record the initial intent behind this project and to serve as the core guide for all future work.
The document should describe what we are building and why, the core features and functionality, and the business model.

## CV Creator

This section outlines the core functionality of CV Creator, the planned AI capabilities, and the future Studio milestone.

Actual app state may differ as the work progresses.

### Core functionality

We are building an application where users can create and download CVs from templates.
Users can either manually enter data inside templates, or import existing CVs from files.

Besides CV creation, users should be able to create their own private templates using a template __Studio__.
This feature should be a later milestone and will probably be available for Premium users only, hidden behind a subscription paywall.


### Powered by AI

To make the app attractive for users and easy to use, we need to leverage LLMs.
LLMs can parse existing CVs from files and help in populating template forms from existing data.
Additionally, LLMs can help users populate the CV form by offering text suggestions, or help with rephrasing existing text.


### Studio - Designing your template

Studio should be one of the milestones after core functionality is up and running.
The idea is that users can design and save their own templates.
This will be possible through the __Studio__ section of the app, where users will be able to create templates from reusable components in an intuitive, easy-to-use way.


## Core Values

What best describes our app:

* __Intuitive__: User's are able to quickly find what they need and understand how the app is working. UI is not cluttered with components and navigation through the app is simple.

* __Easy-To-Use__: Users can start the process without to much hasle. This refers mostly to login, account creation, CV download, subscription model.

## Business Model

We should not force users to create subscriptions. Most users need to update their CV from time to time.
If they need to through a long, multistep process just to to a quick CV update, they might be put off decide to find an alternative solution.

Core functionality should be pay-as-you-go. Additional functionalities might be reserved for "Premium" users and require a subscription.

## Milestones

* __M1__: Core features. Predefined templates should be designed and available in the app, 2 to 3 is enough for the start. Template creation flow is implemented with manual data entry. User can download the finished CV.
There is on account creation, login or subscription mechanism.

* __M2__: File upload and LLM parsing. User can upload an existing file (.doc, .pdf, .txt). Template is prepopulated with parsed data. LLMs are leveraged for parsing. Local free models can be used for testing.

* __M3__: Account creation and login. Adding LLM suggestions to CV form.

* __M4__: Studio POC.

