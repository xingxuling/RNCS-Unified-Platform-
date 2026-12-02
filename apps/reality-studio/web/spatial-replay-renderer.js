'use strict';

importScripts('vsr-spatial-browser.js');

self.onmessage = ({data: {scene, viewport}}) => {
  try {
    const {width, height, pixels, pixelRoot, framePlan} = VSRSpatial3D.renderSpatialReferencePixels(scene, viewport);
    self.postMessage({width, height, pixels, pixelRoot, frameRoot:framePlan.frameRoot}, [pixels.buffer]);
  } catch (error) {
    self.postMessage({error:error.message});
  }
};
