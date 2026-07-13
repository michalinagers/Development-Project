//test script 1

const { Builder, By, until } = require("selenium-webdriver");
const fs = require("fs");
const csv = require("csv-parser");
const readline = require("readline");
const { Key } = require("selenium-webdriver");



fs.createReadStream("passfail.csv")
  .pipe(csv())
  .on("data", (row) => {
    console.log(row); //each row as an object
  })
  .on("end", () => {
    console.log("CSV file successfully processed");
  });
const newrow = "\n";
fs.appendFile("passfail.csv", newrow, (err) => {
  if (err) {
    console.error("Error writing file:", err);
  } else {
    console.log("CSV file successfully written!");
  }
});

function readingTerminal(question) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  
    return new Promise(resolve => {
      rl.question(question, answer => {
        rl.close();
        resolve(answer);
      });
    });
  }

//testing on localhost
const URL = "http://localhost:3000";

async function Script2() {
  const driver = await new Builder().forBrowser("chrome").build();
  console.log("Starting Script 2");
  try {
    //start the test
    await driver.get(URL);

    await driver.sleep(500);

    await driver.wait(
        until.elementLocated(By.linkText("Login")),
        10000
      );
      
      await driver.findElement(By.linkText("Login")).click();
      
    const EMAIL = await readingTerminal("Enter your email: ");

    //inserting email before submitting
    await driver.wait(until.elementLocated(By.id("email")), 10000);
    await driver.findElement(By.id("email")).sendKeys(EMAIL);

    const PASSWORD = await readingTerminal("Enter your password: ");

    await driver.wait(until.elementLocated(By.id("password")), 10000);
    await driver.findElement(By.id("password")).sendKeys(PASSWORD);

    //login button
    await driver.wait(
        until.elementLocated(By.css('button[type="submit"]')),
        10000
      );
    
      await driver.findElement(By.css('button[type="submit"]')).click();    

    await driver.wait(until.urlContains("/login"), 20000);

    //now user can type in the correct 2FA code
    const OTP = await readingTerminal("Enter your 2FA Code: ");
    await otpInput.sendKeys(OTP);

    //submit button for 2FA code
    await driver.wait(
        until.elementLocated(By.css('button[type="submit"]')),
        10000
      );
    
    await driver.findElement(By.css('button[type="submit"]')).click(); 


    console.log("Test completed, check the terminal for results.");
  } catch (err) {
    console.error("Error:", err);
     const data = [["script1", "Fail", datetime, err]];
                
                    const csvContent = data.map((row) => row.join(",")).join("\n");
                
                    fs.appendFile("passfail.csv", csvContent, (err) => {
                      if (err) {
                        console.error("Error writing file:", e);
                      } else {
                        console.log("CSV file successfully written!");
                      }
                    });

  } finally {
    await driver.quit(); //once automated test finishes, browser will close automatically
  }
}

Script2();