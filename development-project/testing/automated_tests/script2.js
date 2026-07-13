const { Builder, By, until } = require("selenium-webdriver");
const fs = require("fs");
const csv = require("csv-parser");
const readline = require("readline");
const { Key } = require("selenium-webdriver");



fs.createReadStream("passfail.csv")
  .pipe(csv())
  .on("data", (row) => {
    console.log(row); 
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
        until.elementLocated(By.css("p.text-green-700")),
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
    return url.includes("/patient/dashboard") ||
           url.includes("/medicalstaff/dashboard")
  }, 10000);

    const profile = await driver.wait(
    until.elementLocated(By.css('a[href="/profile"]')),
    10000
    );

    await driver.wait(until.elementIsVisible(profile), 5000);
    await profile.click();

    await driver.wait(
    until.elementLocated(By.xpath("//dt[normalize-space()='NHS Number']")),
    10000
    );

    const appointments = await driver.wait(
    until.elementLocated(By.css('a[href="/patient/appointments"]')),
    10000
    );

    await driver.wait(until.elementIsVisible(appointments), 5000);
    await appointments.click();

    const results = await driver.wait(
    until.elementLocated(By.css('a[href="/patient/results"]')),
    10000
    );

    await driver.wait(until.elementIsVisible(results), 5000);
    await results.click();

    const resources = await driver.wait(
    until.elementLocated(By.css('a[href="/patient/resources"]')),
    10000
    );

    await driver.wait(until.elementIsVisible(resources), 5000);
    await resources.click();

    const home = await driver.wait(
    until.elementLocated(By.css('a[href="/"]')),
    10000
    );

    await driver.wait(until.elementIsVisible(home), 5000);
    await home.click();

  //getting the URL after wait resolves
  const currentUrl = await driver.getCurrentUrl();


  //writing to CSV based on which dashboard loaded
  let role = "";
  if (currentUrl.includes("/")) role = "Patient";
  else if (currentUrl.includes("/medicalstaff/dashboard")) role = "Medical Staff";

  console.log(`Success: ${role} home page loaded`);
  
  const datetime = new Date();
  console.log(datetime);
  const data = [["script2", "Pass", datetime, role]];
  const csvContent = data.map((row) => row.join(",")).join("\n");

  fs.appendFile("passfail.csv", csvContent, (err) => {
    if (err) {
      console.error("Error writing file:", err);
    } else {
      console.log("CSV file successfully written!");
    }
  });

} catch (error) {
  console.log("Home URL not found within timeout");
}


    console.log("Test completed, check the terminal for results.");
  } catch (err) {
    console.error("Error:", err);
     const data = [["script2", "Fail", datetime, err]];
                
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