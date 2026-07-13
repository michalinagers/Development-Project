const { Builder, By, until } = require("selenium-webdriver");
const fs = require("fs");
const csv = require("csv-parser");
const readline = require("readline");

fs.createReadStream("passfail.csv")
  .pipe(csv())
  .on("data", (row) => console.log(row))
  .on("end", () => console.log("CSV file processed"));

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

async function Script4() {
  const driver = await new Builder().forBrowser("chrome").build();

  console.log("Starting Script 4");

  let datetime = new Date(); 

  try {
    await driver.get(URL);

    //Login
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

    //Enter real OTP
    const otpInput = await driver.wait(
      until.elementLocated(By.id("otp")),
      10000
    );

    await otpInput.clear();
    const OTP = await readingTerminal("Enter your 2FA Code: ");
    await otpInput.sendKeys(OTP);

    await driver.findElement(By.css('button[type="submit"]')).click();

    await driver.wait(async () => {
      const url = await driver.getCurrentUrl();
      return (
        url.includes("/patient/dashboard") ||
        url.includes("/medicalstaff/dashboard")
      );
    }, 10000);

    // Go to appointments
    const appointments = await driver.wait(
      until.elementLocated(
        By.css('a[href="/medicalstaff/appointments"]')
      ),
      10000
    );
    await appointments.click();

    await driver.wait(until.elementLocated(By.css("table tbody tr")), 10000);

    // get first row in table
    const row = await driver.findElement(By.css("table tbody tr"));

    // find Archive/Delete button inside first row
    const deleteBtn = await row.findElement(
    By.xpath(".//button[normalize-space()='Archive' or normalize-space()='Delete']")
    );

    await deleteBtn.click();

    await driver.wait(until.alertIsPresent(), 5000);

    const alert = await driver.switchTo().alert();
    await alert.accept();

    const successMessage = await driver.wait(
      until.elementLocated(
        By.xpath("//p[contains(text(),'Appointment deleted successfully')]")
      ),
      10000
    );

    const text = await successMessage.getText();

    if (text.includes("Appointment deleted successfully")) {
      console.log("Success: Appointment deleted");

      const data = [["script4", "Pass", datetime, "Medical Staff"]];
      const csvContent = data.map((r) => r.join(",")).join("\n");

      fs.appendFile("passfail.csv", csvContent + "\n", (err) => {
        if (err) console.error("CSV error:", err);
        else console.log("CSV updated (PASS)");
      });
    } else {
      throw new Error("Success message mismatch");
    }
  } catch (err) {
    console.error("Test failed:", err);

    const data = [["script4", "Fail", datetime, err.message]];
    const csvContent = data.map((r) => r.join(",")).join("\n");

    fs.appendFile("passfail.csv", csvContent + "\n", (e) => {
      if (e) console.error("CSV write error:", e);
      else console.log("CSV updated (FAIL)");
    });
  } finally {
    await driver.quit();
  }
}

Script4();