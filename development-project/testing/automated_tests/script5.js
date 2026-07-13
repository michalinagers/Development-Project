const { Builder, By, until } = require("selenium-webdriver");
const fs = require("fs");
const csv = require("csv-parser");
const readline = require("readline");

// ---------------- CSV debug ----------------
fs.createReadStream("passfail.csv")
  .pipe(csv())
  .on("data", (row) => console.log(row))
  .on("end", () => console.log("CSV file processed"));

// ---------------- helper ----------------
function readingTerminal(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

const URL = "http://localhost:3000";

// ---------------- TEST ----------------
async function Script5() {
  const driver = await new Builder().forBrowser("chrome").build();

  console.log("Starting Script 5");

  let datetime = new Date();

  try {
    await driver.get(URL);

    // ---------------- LOGIN ----------------
    await driver.wait(until.elementLocated(By.linkText("Login")), 10000);
    await driver.findElement(By.linkText("Login")).click();

    const EMAIL = await readingTerminal("Enter your email: ");
    await driver.findElement(By.id("email")).sendKeys(EMAIL);

    const PASSWORD = await readingTerminal("Enter your password: ");
    await driver.findElement(By.id("password")).sendKeys(PASSWORD);

    const loginBtn = await driver.wait(
      until.elementLocated(By.css('button[type="submit"]')),
      10000
    );
    await loginBtn.click();

    // ---------------- 2FA ----------------
    const otpInput = await driver.wait(
      until.elementLocated(By.id("otp")),
      10000
    );

    const OTP = await readingTerminal("Enter your 2FA Code: ");

    await otpInput.clear();
    await otpInput.sendKeys(OTP);

    await driver.findElement(By.css('button[type="submit"]')).click();

    // ---------------- WAIT DASHBOARD ----------------
    await driver.wait(async () => {
      const url = await driver.getCurrentUrl();
      return (
        url.includes("/patient/dashboard") ||
        url.includes("/medicalstaff/dashboard")
      );
    }, 10000);

    // ---------------- OPEN APPOINTMENTS ----------------
    const appointmentsBtn = await driver.wait(
      until.elementLocated(By.css('a[href="/medicalstaff/patientlist"]')),
      10000
    );

    await appointmentsBtn.click();

        const rows = await driver.wait(
    until.elementsLocated(By.css("tbody tr")),
    10000
    );

    // take first row
    const firstRow = rows[0];

    // ensure it's clickable
    await driver.wait(until.elementIsVisible(firstRow), 5000);

    // click the row
    await firstRow.click();

        const btn = await driver.wait(
    until.elementLocated(By.xpath("//button[normalize-space()='Appointments']")),
    10000
    );

    await driver.wait(until.elementIsVisible(btn), 5000);
    await btn.click();

    // ---------------- CLICK + ADD ----------------
    const addBtn = await driver.wait(
      until.elementLocated(By.xpath("//button[contains(.,'+ Add')]")),
      10000
    );

    await driver.executeScript("arguments[0].click();", addBtn);

    // ---------------- WAIT FOR FORM ----------------
    const form = await driver.wait(
    until.elementLocated(By.css("div.mb-4.p-4")),
    10000
    );

    await driver.wait(until.elementIsVisible(form), 5000);

    const nameInput = await form.findElement(By.name("appointment_name"));
    const description = await form.findElement(By.name("description"));
    const date = await form.findElement(By.name("app_date"));
    const time = await form.findElement(By.name("app_time"));
    const location = await form.findElement(By.name("location"));

    await nameInput.clear();
    await nameInput.sendKeys("Test Appointment");

    await description.clear();
    await description.sendKeys("Automated test description");

    await date.sendKeys("2026-04-13");
    await time.sendKeys("10:30");
    await location.sendKeys("Sheffield");

    const submitBtn = await driver.wait(
      until.elementLocated(By.xpath("//button[normalize-space()='Submit']")),
      10000
    );

    await driver.executeScript("arguments[0].click();", submitBtn);

    const successMessage = await driver.wait(
      until.elementLocated(
        By.xpath("//div[contains(.,'Appointment added successfully!')]")
      ),
      10000
    );

    const text = await successMessage.getText();

    if (text.includes("successfully")) {
      console.log("Success: Appointment created");

      const data = [["script5", "Pass", datetime, "Medical Staff"]];
      const csvContent = data.map(r => r.join(",")).join("\n");

      fs.appendFile("passfail.csv", csvContent + "\n", (err) => {
        if (err) console.error("CSV error:", err);
        else console.log("CSV updated (PASS)");
      });
    } else {
      throw new Error("Success message not found");
    }

  } catch (err) {
    console.error("Test failed:", err);

    const data = [["script5", "Fail", datetime, err.message]];
    const csvContent = data.map(r => r.join(",")).join("\n");

    fs.appendFile("passfail.csv", csvContent + "\n", (e) => {
      if (e) console.error("CSV error:", e);
      else console.log("CSV updated (FAIL)");
    });

  } finally {
    await driver.quit();
  }
}

Script5();