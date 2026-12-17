import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmiState,stepHmi,startHmi,stopHmi,resetHmi,setHmiParam,raiseHmiAlarm,ackHmiAlarms,hmiStations} from '../src/hmi-demo.mjs';

test('HMI demo cycles stations and counts parts until the batch is done',()=>{
 let s=setHmiParam(createHmiState(),'batch',2).state;s=setHmiParam(s,'cycle',4).state;s=startHmi(s);
 s=stepHmi(s,1000);assert.equal(s.step,0);assert.equal(s.count,1);
 s=stepHmi(s,3000);assert.equal(s.step,3);
 s=stepHmi(s,1000);assert.equal(s.count,2);assert.equal(s.running,false);
 assert.match(startHmi(s).error,/Partia/);assert.equal(resetHmi(s).count,0);
 assert.equal(hmiStations.length,4);
});
test('HMI demo validates parameter ranges',()=>{
 const s=createHmiState();
 assert.equal(setHmiParam(s,'temp',300).error,'Zakres 20 … 250');
 assert.equal(setHmiParam(s,'cycle','7,5').state.params.cycle,7.5);
 assert.equal(setHmiParam(s,'cycle','x').error,'Niepoprawna wartość');
});
test('HMI demo alarms stop the machine and block start until acknowledged',()=>{
 let s=raiseHmiAlarm(startHmi(createHmiState()),'Osłona');
 assert.equal(s.running,false);assert.ok(startHmi(s).error);
 s=ackHmiAlarms(s);assert.equal(startHmi(s).running,true);assert.equal(stopHmi(s).step,-1);
});
test('HMI demo shows device states, manual outputs and translations',async()=>{
 const {hmiDevice,toggleHmiOutput,hmiText}=await import('../src/hmi-demo.mjs');
 let s=createHmiState();const saw=hmiStations[1].devices[0];
 assert.deepEqual(hmiDevice(s,1,saw),[false,'0 Hz']);
 s=toggleHmiOutput(s,1,'motor');assert.deepEqual(hmiDevice(s,1,saw),[true,'50 Hz']);
 assert.ok(toggleHmiOutput(startHmi(s),1,'motor').error);assert.deepEqual(startHmi(s).out,{});
 assert.equal(hmiText('en','Ustawienia'),'Settings');assert.equal(hmiText('en','Zakres 2 … 20'),'Range 2 … 20');assert.equal(hmiText('pl','Ustawienia'),'Ustawienia');
});
