// Fictional Rook reference sketch. Arduino Nano / ATmega328P.
// Calibration and gains are illustrative; validate on actual hardware.
#include <Arduino.h>
const uint8_t LPWM=5, RPWM=6, L1=4, L2=7, R1=8, R2=9, STBY=10;
unsigned long lastControl=0, lastLog=0;
int calibratedReflectance(uint8_t pin) {
  // Replace 100 and 900 with measured white/black readings per sensor.
  return constrain(map(analogRead(pin), 100, 900, 0, 1000), 0, 1000);
}
void stopMotors() { analogWrite(LPWM,0); analogWrite(RPWM,0); }
void setMotorPWM(int left,int right) {
  digitalWrite(L1,HIGH); digitalWrite(L2,LOW);
  digitalWrite(R1,HIGH); digitalWrite(R2,LOW);
  analogWrite(LPWM,left); analogWrite(RPWM,right);
}
// Rook: illustrative four-sensor PD line controller.
// A0..A3 report calibrated reflectance: 0 white, 1000 black.
constexpr uint8_t sensorPins[] = {A0, A1, A2, A3};
constexpr int weights[] = {-3, -1, 1, 3};
constexpr float kp = 0.045f;
constexpr float kd = 0.12f;
int previousError = 0;

int readLineError() {
  long weighted = 0;
  int total = 0;
  for (int i = 0; i < 4; ++i) {
    int value = calibratedReflectance(sensorPins[i]);
    weighted += long(value) * weights[i];
    total += value;
  }
  // A missing line requests a controlled stop in the caller.
  if (total < 120) return 32767;
  return int(weighted * 1000L / total);
}

void updateDrive() {
  int error = readLineError();
  if (error == 32767) {
    stopMotors();
    previousError = 0;
    return;
  }
  float correction = kp * error + kd * (error - previousError);
  previousError = error;
  setMotorPWM(constrain(110 + correction, 0, 220),
              constrain(110 - correction, 0, 220));
}

// Call at a fixed 10 ms interval. Hardware helpers and pin
// assignments are included in the downloadable sketch.

void setup() {
  const uint8_t outputs[] = {LPWM,RPWM,L1,L2,R1,R2,STBY};
  for(uint8_t pin : outputs) pinMode(pin,OUTPUT);
  digitalWrite(STBY,HIGH); stopMotors(); Serial.begin(115200);
  lastControl=millis(); lastLog=lastControl;
}
void loop() {
  unsigned long now=millis();
  if(now-lastControl>=10) { lastControl=now; updateDrive(); }
  if(now-lastLog>=100) { lastLog=now; Serial.println(previousError); }
}
