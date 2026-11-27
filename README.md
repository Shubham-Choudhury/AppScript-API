# AppScript-API

### A Free, Lightweight REST API Using Google Apps Script and Google Sheets

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Google Apps Script](https://img.shields.io/badge/Backend-Google%20Apps%20Script-4285F4?logo=google)](https://developers.google.com/apps-script)
[![JavaScript](https://img.shields.io/badge/Frontend-JavaScript-yellow?logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![JSON](https://img.shields.io/badge/Response-JSON-orange)](https://www.json.org/)
[![GitHub Pages](https://img.shields.io/badge/Hosting-GitHub%20Pages-black?logo=github)](https://pages.github.com/)

**AppScript-API** is a free and lightweight REST API built using Google Apps Script that converts Google Sheets data into JSON responses.

It allows developers to use Google Sheets as a simple data source for HTML, CSS, and JavaScript applications without maintaining a dedicated backend server or database infrastructure.

Simply upload your Excel file to Google Sheets, deploy the Apps Script as a Web App, and access your spreadsheet data through HTTP GET requests.

**Free to use for personal, educational, and commercial projects. Attribution to the original author is appreciated.**

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Step 1: Prepare Your Excel File](#step-1-prepare-your-excel-file)
- [Step 2: Import Excel into Google Sheets](#step-2-import-excel-into-google-sheets)
- [Step 3: Create Google Apps Script Project](#step-3-create-google-apps-script-project)
- [Step 4: Configure the API](#step-4-configure-the-api)
- [Step 5: Deploy the API](#step-5-deploy-the-api)
- [API Endpoints](#api-endpoints)
- [JSON Response Structure](#json-response-structure)
- [Using the API with JavaScript](#using-the-api-with-javascript)
- [Using the API with HTML](#using-the-api-with-html)
- [Error Handling](#error-handling)
- [Project Structure](#project-structure)
- [Limitations](#limitations)
- [Security Considerations](#security-considerations)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [Attribution](#attribution)
- [License](#license)
- [Author](#author)

---

## Overview

Traditionally, building a REST API requires a backend framework such as Flask, Django, Express.js, or FastAPI, along with a database.

AppScript-API provides a simpler alternative for applications that only need to retrieve spreadsheet data.

Google Sheets acts as the data source, while Google Apps Script handles API requests and generates JSON responses.

### Why AppScript-API?

- No dedicated backend server required.
- No database server configuration required.
- No paid hosting required for the basic setup.
- Easy integration with static websites.
- Supports multiple Google Sheets worksheets.
- Supports pagination.
- Provides structured JSON responses.
- Works with GitHub Pages and other static hosting platforms.

## Features

| Feature                | Description                                               |
| ---------------------- | --------------------------------------------------------- |
| REST API               | Provides HTTP GET endpoints                               |
| Excel Support          | Import Excel data into Google Sheets                      |
| JSON Conversion        | Automatically converts spreadsheet rows into JSON objects |
| Multiple Worksheets    | Access different worksheets using query parameters        |
| Pagination             | Retrieve records page by page                             |
| Dynamic Data           | Read updated spreadsheet data on subsequent requests      |
| Error Handling         | Structured success and error responses                    |
| JavaScript Integration | Supports Fetch API                                        |
| Serverless Backend     | Runs entirely on Google Apps Script                       |
| Free Hosting           | Uses Google Apps Script and Google Sheets                 |

---

## Architecture

The application follows a simple client-server architecture.

```text
             EXCEL FILE (.xlsx)
                    |
                    v
              GOOGLE SHEETS
                    |
                    v
           GOOGLE APPS SCRIPT
                    |
                    v
               REST API
                    |
               HTTP GET
                    |
                    v
          FRONTEND APPLICATION
                    |
          +---------+---------+
          |         |         |
          v         v         v
        HTML       CSS    JavaScript
                    |
                    v
               GITHUB PAGES
```

### How It Works

1. Upload your Excel file to Google Sheets.
2. Google Apps Script reads the spreadsheet.
3. The first row is treated as column headers.
4. Remaining rows are converted into JSON objects.
5. The API returns JSON through HTTP GET requests.
6. JavaScript fetches and processes the response.
7. The frontend displays the retrieved data.

---

## Technology Stack

| Technology         | Purpose                         |
| ------------------ | ------------------------------- |
| Google Apps Script | Backend API                     |
| Google Sheets      | Data storage                    |
| JavaScript         | API development and integration |
| JSON               | Data exchange format            |
| HTML5              | Frontend structure              |
| CSS3               | Frontend styling                |
| GitHub Pages       | Frontend hosting                |

---

# Getting Started

## Step 1: Prepare Your Excel File

Create an Excel file with the first row containing column headers.

Example:

| ID  | Name  | Department | Semester |
| --- | ----- | ---------- | -------- |
| 1   | Rahul | BCA        | 1        |
| 2   | Amit  | MCA        | 2        |
| 3   | Priya | BCA        | 3        |

### Important Guidelines

- The first row must contain column headers.
- Each subsequent row represents one record.
- Avoid duplicate column names.
- Avoid completely blank column headers.
- Avoid merged cells in the data table.
- Keep the data structure consistent.

## Step 2: Import Excel into Google Sheets

1. Visit [Google Sheets](https://sheets.google.com/).
2. Create a new spreadsheet or upload your Excel file.
3. Open the Excel file using Google Sheets.
4. Verify that the data has been imported correctly.
5. Note the worksheet name.

### Obtain Spreadsheet ID

Open your Google Spreadsheet.

Example URL:

```text
https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit
```

Copy the value between `/d/` and `/edit`.

This value will be required when configuring the API.

## Step 3: Create Google Apps Script Project

1. Visit [Google Apps Script](https://script.google.com/).
2. Click **New Project**.
3. Rename the project to `AppScript-API`.
4. Open the `Code.gs` file.
5. Add the backend implementation.

### Main API Function

The API uses the `doGet(e)` function.

```javascript
function doGet(e) {
  const params = e.parameter;

  const sheetName = params.sheet || "Sheet1";

  const spreadsheet = SpreadsheetApp.openById("YOUR_SPREADSHEET_ID");

  const sheet = spreadsheet.getSheetByName(sheetName);

  const values = sheet.getDataRange().getValues();

  const headers = values[0];

  const records = values.slice(1).map((row) => {
    const obj = {};

    headers.forEach((header, index) => {
      obj[header] = row[index];
    });

    return obj;
  });

  return ContentService.createTextOutput(JSON.stringify(records)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
```

**Note:** This is a minimal example for understanding the API mechanism. Use the complete `Code.gs` implementation for pagination, validation, duplicate-header handling, and error handling.

## Step 4: Configure the API

Configure the spreadsheet and API settings.

```javascript
const CONFIG = {
  SPREADSHEET_ID: "YOUR_SPREADSHEET_ID",

  DEFAULT_SHEET: "Students",

  DEFAULT_PAGE_SIZE: 100,

  MAX_PAGE_SIZE: 500,

  ALLOW_SHEET_LIST: true,
};
```

Replace the placeholder values with your actual configuration.

| Configuration     | Description                           |
| ----------------- | ------------------------------------- |
| SPREADSHEET_ID    | Google Spreadsheet ID                 |
| DEFAULT_SHEET     | Default worksheet name                |
| DEFAULT_PAGE_SIZE | Default records per request           |
| MAX_PAGE_SIZE     | Maximum allowed records per request   |
| ALLOW_SHEET_LIST  | Enables or disables worksheet listing |

## Step 5: Deploy the API

After completing the Apps Script implementation:

1. Click **Deploy**.
2. Select **New deployment**.
3. Choose **Web app**.
4. Configure the deployment settings.

| Setting        | Value                                 |
| -------------- | ------------------------------------- |
| Execute as     | Me                                    |
| Who has access | Anyone, for intentionally public data |

5. Click **Deploy**.
6. Authorize the requested permissions.
7. Copy the Web App URL.

Your API URL will look like:

```text
https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

**Congratulations! Your REST API is now deployed.**

---

# API Endpoints

The API uses HTTP GET requests and supports query parameters.

Assume your base API URL is:

```text
https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

### 1. Get All Records from Default Worksheet

```http
GET /exec
```

Returns records from the configured default worksheet.

### 2. Get Records from a Specific Worksheet

```http
GET /exec?sheet=Students
```

Returns records from the `Students` worksheet.

### 3. Get the First Page

```http
GET /exec?sheet=Students&page=1&limit=50
```

Returns the first 50 records.

### 4. Get the Next Page

```http
GET /exec?sheet=Students&page=2&limit=50
```

Returns the next 50 records.

### 5. Get Available Worksheets

```http
GET /exec?action=sheets
```

Returns available worksheet names and dimensions when worksheet listing is enabled.

### Endpoint Reference

| Endpoint               | Description                |
| ---------------------- | -------------------------- |
| `/exec`                | Get default worksheet data |
| `/exec?sheet=Students` | Get Students worksheet     |
| `/exec?page=1`         | Get first page             |
| `/exec?page=2`         | Get second page            |
| `/exec?limit=50`       | Set page size              |
| `/exec?action=sheets`  | Get available worksheets   |

### Query Parameters

| Parameter | Type    | Default            | Description                         |
| --------- | ------- | ------------------ | ----------------------------------- |
| `sheet`   | String  | Configured default | Worksheet name                      |
| `page`    | Integer | 1                  | Page number                         |
| `limit`   | Integer | 100                | Records per page                    |
| `action`  | String  | None               | Special operation, such as `sheets` |

The maximum page size is 500 records.

---

# JSON Response Structure

All normal API responses use a consistent JSON structure.

## Successful Response

```json
{
  "success": true,
  "data": [
    {
      "ID": 1,
      "Name": "Rahul",
      "Department": "BCA",
      "Semester": 1
    },
    {
      "ID": 2,
      "Name": "Amit",
      "Department": "MCA",
      "Semester": 2
    }
  ],
  "meta": {
    "sheet": "Students",
    "totalRecords": 2,
    "page": 1,
    "limit": 100,
    "totalPages": 1,
    "returnedRecords": 2,
    "hasNextPage": false,
    "hasPreviousPage": false
  },
  "timestamp": "2026-11-27T12:00:00.000Z"
}
```

### Response Fields

| Field             | Description                               |
| ----------------- | ----------------------------------------- |
| `success`         | Indicates whether the operation succeeded |
| `data`            | Contains the requested records            |
| `meta`            | Contains pagination information           |
| `totalRecords`    | Total number of records                   |
| `page`            | Current page                              |
| `limit`           | Maximum records per page                  |
| `totalPages`      | Total number of pages                     |
| `returnedRecords` | Number of records returned                |
| `hasNextPage`     | Indicates whether another page exists     |
| `hasPreviousPage` | Indicates whether a previous page exists  |
| `timestamp`       | Response generation time                  |

## Error Response

```json
{
  "success": false,
  "error": {
    "code": "SHEET_NOT_FOUND",
    "message": "The requested sheet does not exist.",
    "details": {
      "requestedSheet": "InvalidSheet"
    }
  },
  "timestamp": "2026-11-27T12:00:00.000Z"
}
```

---

# Using the API with JavaScript

JavaScript's Fetch API allows you to retrieve JSON data from the deployed Google Apps Script endpoint.

## 1. Basic GET Request

```javascript
const API_URL = "YOUR_GOOGLE_APPS_SCRIPT_URL";

async function getData() {
  const response = await fetch(API_URL);

  const result = await response.json();

  console.log(result);
}

getData();
```

## 2. GET Request with Error Handling

```javascript
async function getData() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error.message);
    }

    return result.data;
  } catch (error) {
    console.error("API Error:", error);

    return null;
  }
}
```

## 3. Fetch Data from a Specific Worksheet

```javascript
async function getStudents() {
  const url = new URL(API_URL);

  url.searchParams.set("sheet", "Students");

  const response = await fetch(url);

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error.message);
  }

  return result.data;
}
```

## 4. Fetch Paginated Data

```javascript
async function getStudents(page = 1) {
  const url = new URL(API_URL);

  url.searchParams.set("sheet", "Students");

  url.searchParams.set("page", page);

  url.searchParams.set("limit", 50);

  const response = await fetch(url);

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error.message);
  }

  return result;
}
```

## 5. Process JSON Data

```javascript
async function displayStudents() {
  const students = await getStudents();

  if (!students) {
    return;
  }

  students.forEach((student) => {
    console.log(student.ID);

    console.log(student.Name);

    console.log(student.Department);
  });
}

displayStudents();
```

## 6. Display JSON Data in HTML

HTML:

```html
<table>
  <thead>
    <tr>
      <th>ID</th>
      <th>Name</th>
      <th>Department</th>
    </tr>
  </thead>

  <tbody id="studentTable"></tbody>
</table>
```

JavaScript:

```javascript
async function displayStudents() {
  const students = await getStudents();

  const tbody = document.getElementById("studentTable");

  tbody.replaceChildren();

  students.forEach((student) => {
    const row = document.createElement("tr");

    ["ID", "Name", "Department"].forEach((key) => {
      const cell = document.createElement("td");

      cell.textContent = student[key] ?? "";

      row.appendChild(cell);
    });

    tbody.appendChild(row);
  });
}
```

---

# Using the API with HTML, CSS and JavaScript

You can directly integrate this API into static websites hosted on GitHub Pages.

### Recommended Project Structure

```text
my-project/
│
├── index.html
│
├── css/
│   └── style.css
│
├── js/
│   ├── config.js
│   ├── api.js
│   └── app.js
│
└── README.md
```

### config.js

```javascript
const CONFIG = {
  API_URL: "YOUR_GOOGLE_APPS_SCRIPT_URL",

  DEFAULT_SHEET: "Students",

  PAGE_SIZE: 100,

  REQUEST_TIMEOUT: 15000,
};
```

### api.js

Keep API communication in a separate JavaScript file.

```javascript
class GoogleSheetsAPI {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  async get(params = {}) {
    const url = new URL(this.baseURL);

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, value);
      }
    });

    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      CONFIG.REQUEST_TIMEOUT,
    );

    try {
      const response = await fetch(url, {
        method: "GET",
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error.message);
      }

      return result;
    } catch (error) {
      if (error.name === "AbortError") {
        throw new Error("Request timed out.");
      }

      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  async getData(sheet, page = 1, limit = 100) {
    return this.get({
      sheet,
      page,
      limit,
    });
  }
}

const api = new GoogleSheetsAPI(CONFIG.API_URL);
```

### app.js

```javascript
async function loadStudents() {
  try {
    const result = await api.getData(CONFIG.DEFAULT_SHEET, 1, CONFIG.PAGE_SIZE);

    console.log(result.data);
  } catch (error) {
    console.error(error.message);
  }
}

loadStudents();
```

### index.html

```html
<!DOCTYPE html>

<html lang="en">
  <head>
    <meta charset="UTF-8" />

    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <title>AppScript API Demo</title>
  </head>

  <body>
    <h1>AppScript API Demo</h1>

    <p>Open the browser console to view the API response.</p>

    <script src="js/config.js"></script>

    <script src="js/api.js"></script>

    <script src="js/app.js"></script>
  </body>
</html>
```

---

# Limitations

AppScript-API is designed for simple read-only data access. It is not a replacement for a full backend framework.

### Google Apps Script Limitations

- Execution time limits apply.
- Daily service quotas apply.
- Concurrent execution limits apply.
- Not suitable for high-traffic applications.
- Not designed for heavy computational workloads.
- Large spreadsheet datasets may increase response time.

Refer to the official documentation:

https://developers.google.com/apps-script/guides/services/quotas

### Data Synchronization

The API reads data from Google Sheets.

Changes made directly in Google Sheets are reflected in subsequent API requests.

Changes made to the original Excel file do not automatically synchronize with Google Sheets. You must re-import or synchronize the updated file.

### CORS Considerations

Google Apps Script ContentService uses redirects when serving responses.

Simple cross-origin GET requests can work from GitHub Pages, but browser behavior should be tested with the deployed application.

Avoid unnecessary custom request headers.

---

# Security Considerations

**Important:** Publicly deployed APIs should only expose data intended for public access.

- Do not expose confidential student information.
- Do not store passwords or secret API keys in frontend JavaScript.
- Do not assume that hiding the API URL provides security.
- Restrict access to the underlying spreadsheet.
- Validate request parameters on the backend.
- Carefully configure Google Apps Script deployment permissions.

Anyone who can access a publicly exposed API may be able to retrieve its data.

---

# Troubleshooting

| Problem             | Possible Solution                                                |
| ------------------- | ---------------------------------------------------------------- |
| Failed to fetch     | Check network connection, deployment URL and browser CORS errors |
| HTTP 404            | Verify the Web App URL                                           |
| Permission denied   | Check deployment permissions                                     |
| SHEET_NOT_FOUND     | Verify the worksheet name                                        |
| INVALID_PAGINATION  | Use positive integer values                                      |
| Empty response      | Check whether the worksheet contains records                     |
| JSON parsing error  | Check the API response and deployment                            |
| Request timeout     | Reduce page size and optimize spreadsheet access                 |
| Old deployment code | Update the existing deployment to a new version                  |

---

# Contributing

Contributions, bug reports, feature requests, and improvements are welcome.

If you would like to contribute:

1. Fork this repository.
2. Create a new branch.
3. Make your changes.
4. Test your implementation.
5. Submit a Pull Request.

Please ensure that your contributions follow the existing project structure and coding conventions.

---

# Attribution

This project is free to use for personal, educational, and commercial purposes under the MIT License.

If you use, modify, or redistribute this project, please give appropriate credit to the original author.

**Original Author:** Shubham Choudhury

**GitHub:** [Shubham-Choudhury](https://github.com/Shubham-Choudhury)

**Repository:** [AppScript-API](https://github.com/Shubham-Choudhury/AppScript-API)

Please retain the original copyright and MIT License notice when redistributing this software.

---

# License

This project is licensed under the **MIT License**.

You are free to:

- Use the software.
- Copy and modify the source code.
- Distribute original or modified versions.
- Use it for personal and commercial projects.

The copyright and license notice must be retained when redistributing the software.

See the [LICENSE](LICENSE) file for details.

---

# Author

**Shubham Choudhury**

- GitHub: [@Shubham-Choudhury](https://github.com/Shubham-Choudhury)
- LinkedIn: [Shubham Choudhury](https://www.linkedin.com/in/shubham-choudhury/)

If you find this project useful, consider giving it a ⭐ on GitHub.

---

**Made with ❤️ using Google Apps Script.**
