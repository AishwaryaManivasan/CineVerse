// Initializes global React, ReactDOM, and htm references for shared helper compatibility
import React from 'react';
import ReactDOM from 'react-dom/client';
import htm from 'htm';

if (typeof window !== 'undefined') {
  window.React = React;
  window.ReactDOM = ReactDOM;
  window.htm = htm;
}
