const fs = require("fs");

const filename = process.argv[2];

let drivers = new Map();
let rides = new Map();
let onGoingrides = new Map();

fs.readFile(filename, "utf8", (err, data) => {
  if (err) {
    console.error("Error reading file:", err);
    return;
  }

  const lines = data.split("\n").filter((line) => line.trim() !== "");

  lines.forEach((line) => {
    if (line.startsWith("ADD_DRIVER")) {
      const [_, driverName, coordinate_x, coordinate_y] = line
        .split(" ")
        .filter((e) => e.trim() !== "");
      if (
        !drivers.has(driverName) 
      ) {
        drivers.set(driverName, {
          coordinate_x: parseInt(coordinate_x),
          coordinate_y: parseInt(coordinate_y),
          rides: [],
          isAvailable: true,
        });
      } else if (drivers.has(driverName)) {
        console.log(`Driver ${driverName} already exists`);
      } else if (!driverName || !coordinate_x || !coordinate_y) {
        console.log("Invalid ADD_DRIVER command");
      }

      // console.log(drivers)
    } else if (line.startsWith("ADD_RIDER")) {
      const [_, riderName, coordinate_x, coordinate_y] = line
        .split(" ")
        .filter((e) => e.trim() !== "");
      if (!rides.has(riderName)) {
        rides.set(riderName, {
          coordinate_x: parseInt(coordinate_x),
          coordinate_y: parseInt(coordinate_y),
          assignedDriver: null,
          matchedDrivers: [],
        });
      } else if (rides.has(riderName)) {
        console.log(`Rider ${riderName} already exists`);
      } else if (!riderName || !coordinate_x || !coordinate_y) {
        console.log("Invalid ADD_RIDER command");
      }

      //
    } else if (line.startsWith("MATCH")) {
      const [_, riderName] = line.split(" ").filter((e) => e.trim() !== "");
      if (!riderName || !rides.has(riderName)) {
        console.log("INVALID_RIDE");
        // return;
      } else if (rides.get(riderName).assignedDriver) {
        console.log(`RIDE_NOT_COMPLETED`);
        // return;
      } else {
        const rider = rides.get(riderName);
        let listOfAvailableDrivers = [];
        const driversAvailable = Array.from(drivers.entries()).filter(
          ([_, driver]) => driver.isAvailable
        );
        driversAvailable.forEach(([driverName, driver]) => {
          const distance = Math.sqrt(
            Math.pow(driver.coordinate_x - rider.coordinate_x, 2) +
              Math.pow(driver.coordinate_y - rider.coordinate_y, 2)
          );

          if (distance <= 5) {
            listOfAvailableDrivers.push({ driverName, distance });
          }
        });
        if (listOfAvailableDrivers.length === 0) {
          console.log(`NO_DRIVERS_AVAILABLE`);
        } else {
          listOfAvailableDrivers.sort((a, b) => {
            if (a.distance !== b.distance) {
              return a.distance - b.distance;
            }
            return a.driverName.localeCompare(b.driverName);
          });
          console.log(
            "DRIVERS_MATCHED",
            listOfAvailableDrivers.map((d) => d.driverName).join(" ")
          );
          rides.get(riderName).matchedDrivers = listOfAvailableDrivers.map(
            (d) => d.driverName
          );
        }
      }
    } else if (line.startsWith("START_RIDE")) {
      let [_, rideId, driverIndex, riderName] = line
        .split(" ")
        .filter((e) => e.trim() !== "");

        driverIndex = parseInt(driverIndex, 10);

      if (
        !rides.has(riderName) ||
        rides.get(riderName).matchedDrivers.length <= driverIndex
        || rides.get(riderName).assignedDriver
        || !drivers.get(rides.get(riderName).matchedDrivers[driverIndex - 1]).isAvailable 
        || onGoingrides.get(rideId)
      ) {
        console.log("INVALID_RIDE");
      } else {
        onGoingrides.set(rideId, {
            rideId, 
            riderName,
            driverName : rides.get(riderName).matchedDrivers[driverIndex - 1],
            startX : rides.get(riderName).coordinate_x,
            startY :  rides.get(riderName).coordinate_y,
            endX : null,
            endY : null
        });

        rides.get(riderName).assignedDriver = rides.get(riderName).matchedDrivers[driverIndex - 1];
        drivers.get(rides.get(riderName).matchedDrivers[driverIndex - 1]).isAvailable = false;
        console.log(`RIDE_STARTED ${rideId}`)
      }
    }
  });
});
