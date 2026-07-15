import React from 'react';
import ReactDom from 'react-dom';
import OptionsPage from './components/OptionsPage';
import { messageKeys, translate } from './i18n';

const reactRoot = document.getElementById('react');
document.title = translate(messageKeys.optionsPageTitle);

if (reactRoot) {
    ReactDom.render(<OptionsPage />, reactRoot);
}
