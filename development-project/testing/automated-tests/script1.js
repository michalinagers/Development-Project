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

async function Script1() {
  const driver = await new Builder().forBrowser("chrome").build();
  console.log("Starting Script 1");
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

    //checking if 2FA accepts incorrect codes
    await driver.wait(until.elementLocated(By.id("otp")), 10000);
    await driver.findElement(By.id("otp")).sendKeys(234758);
    
    //submitting wrong 2FA code
    await driver.wait(
        until.elementLocated(By.css('button[type="submit"]')),
        10000
      );
    
    await driver.findElement(By.css('button[type="submit"]')).click(); 

    const errorMessage = await driver.wait(
        until.elementLocated(By.css("p.text-red-500")),
        10000
      );
      
      const text = await errorMessage.getText();
      if (text === "2FA code expired or not found") {
        console.log("Success: 2FA error validation works");
      }      

    //clearing incorrect code from the input fields
    const otpInput = await driver.wait(until.elementLocated(By.id("otp")), 10000);
    await driver.wait(until.elementIsVisible(otpInput), 5000);
    await driver.wait(until.elementIsEnabled(otpInput), 5000);

    //clicking on the 2FA input
    await otpInput.click();

    //clearing incorrect 2FA code using backspace 6 times (2FA code is 6 numbers long)
    for (let i = 0; i < 6; i++) {
        await otpInput.sendKeys(Key.BACK_SPACE);
      }

    //now user can type in the correct 2FA code
    const OTP = await readingTerminal("Enter your 2FA Code: ");
    await otpInput.sendKeys(OTP);

    //submit button for 2FA code
    await driver.wait(
        until.elementLocated(By.css('button[type="submit"]')),
        10000
      );
    
    await driver.findElement(By.css('button[type="submit"]')).click(); 



    try {
  //waiting until the URL contains one of the dashboard paths
  await driver.wait(async () => {
    const url = await driver.getCurrentUrl();
    return url.includes("/consumer/dashboard") ||
           url.includes("/helpdeskagent/dashboard") ||
           url.includes("/supportperson/dashboard");
  }, 10000);

  //getting the URL after wait resolves
  const currentUrl = await driver.getCurrentUrl();

  //writing to CSV based on which dashboard loaded
  let role = "";
  if (currentUrl.includes("/consumer/dashboard")) role = "Consumer";
  else if (currentUrl.includes("/helpdeskagent/dashboard")) role = "Helpdesk Agent";
  else if (currentUrl.includes("/supportperson/dashboard")) role = "Support Person";

  console.log(`Success: ${role} dashboard loaded`);
  
  const datetime = new Date();
  console.log(datetime);
  const data = [["script1", "Pass", datetime, role]];
  const csvContent = data.map((row) => row.join(",")).join("\n");

  fs.appendFile("passfail.csv", csvContent, (err) => {
    if (err) {
      console.error("Error writing file:", err);
    } else {
      console.log("CSV file successfully written!");
    }
  });

} catch (error) {
  console.log("Dashboard URL not found within timeout");
}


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

Script1();