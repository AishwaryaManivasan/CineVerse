// Shared React 18 & HTM binding helper for zero-build ES modules

const React = window.React;
const ReactDOM = window.ReactDOM;
const html = window.htm.bind(React.createElement);

const {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef
} = React;

export {
  React,
  ReactDOM,
  html,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef
};
