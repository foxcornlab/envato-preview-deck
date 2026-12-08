const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(__dirname+'/envato-preview-downloader.user.js','utf8');
const functions=code.slice(code.indexOf('    let bundledEncoder;'),code.indexOf('    function saveBlob('));
const ctx={Blob,Int16Array,Int8Array,Math,Promise,setTimeout}; vm.createContext(ctx);

vm.runInContext(functions+'\nthis.encode = encodeMp3; this.pcm = pcm16;',ctx);
(async()=>{
assert.deepEqual([...ctx.pcm(new Float32Array([-2,-1,0,1,2]))],[-32768,-32768,0,32767,32767]);
for(const channels of [1,2]){
const length=44100*2;
const samples=Array.from({length:channels},(_,ch)=>Float32Array.from({length},(_,i)=>.3*Math.sin(2*Math.PI*(ch?660:440)*i/44100)));
const blob=await ctx.encode({numberOfChannels:channels,sampleRate:44100,length,getChannelData:i=>samples[i]},()=>{});
assert.equal(blob.type,'audio/mpeg');assert.ok(blob.size>40000);
fs.writeFileSync(__dirname+`/test-${channels}ch.mp3`,Buffer.from(await blob.arrayBuffer()));
}
console.log('PASS: PCM clipping; real mono + stereo MP3 encoding at 192 kbps.');
})();
