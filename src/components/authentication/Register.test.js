import React from 'react';
import {fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {useDispatch, useSelector} from 'react-redux';
import {userActions} from '../../redux/actions';

jest.mock('react-redux', () => ({useDispatch: jest.fn(), useSelector: jest.fn()}));
jest.mock('../../redux/actions', () => ({
    userActions: {logout: jest.fn(() => ({type: 'LOGOUT'})), register: jest.fn(() => ({type: 'REGISTER'}))}
}));
jest.mock('@hcaptcha/react-hcaptcha', () => {
    const React = require('react');
    return React.forwardRef(({onVerify, onExpire, onError}, ref) => {
        React.useImperativeHandle(ref, () => ({resetCaptcha: jest.fn()}));
        return <div>
            <button type="button" onClick={() => onVerify('captcha-token')}>Verify</button>
            <button type="button" onClick={onExpire}>Expire</button>
            <button type="button" onClick={onError}>Captcha error</button>
        </div>;
    });
});

process.env.REACT_APP_HCAPTCHA_SITEKEY = 'test-sitekey';
const Register = require('./Register').default;
const dispatch = jest.fn();
let state;

beforeEach(() => {
    jest.clearAllMocks();
    process.env.REACT_APP_HCAPTCHA_SITEKEY = 'test-sitekey';
    state = {registrationReducer: {}, alertReducer: {}};
    useDispatch.mockReturnValue(dispatch);
    useSelector.mockImplementation(select => select(state));
});

function showForm() {
    return render(<MemoryRouter><Register/></MemoryRouter>);
}

function fillForm() {
    for (const [label, value] of [
        [/^Username/, 'test-user'], [/^Email/, 'user@example.com'],
        [/^Password/, 'test-pass'], [/^Confirm the password/, 'test-pass']
    ]) {
        fireEvent.change(screen.getByLabelText(label), {target: {value}});
    }
    fireEvent.click(screen.getAllByRole('checkbox')[0]);
}

test('requires verification, sends the token and consumes it after submission', () => {
    showForm();
    fillForm();
    const submit = screen.getByRole('button', {name: 'Register'});
    expect(submit.disabled).toBe(true);
    fireEvent.submit(screen.getByRole('form', {name: 'Registration'}));
    expect(userActions.register).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Verify'));
    expect(submit.disabled).toBe(false);
    fireEvent.click(submit);
    expect(userActions.register).toHaveBeenCalledWith(expect.objectContaining({
        username: 'test-user', hcaptcha_token: 'captcha-token'
    }));
    expect(submit.disabled).toBe(true);
});

test.each(['Expire', 'Captcha error'])('%s clears a verified token', action => {
    showForm();
    fireEvent.click(screen.getByText('Verify'));
    fireEvent.click(screen.getByText(action));
    expect(screen.getByRole('button', {name: 'Register'}).disabled).toBe(true);
});

test('shows backend verification errors and blocks duplicate submission while registering', () => {
    state = {
        registrationReducer: {registering: true},
        alertReducer: {type: 'error', message: JSON.stringify({hcaptcha_token: ['Verification failed.']})}
    };
    showForm();
    fireEvent.click(screen.getByText('Verify'));
    expect(screen.getByText('Verification failed.')).toBeTruthy();
    expect(screen.getByRole('button', {name: 'Register'}).disabled).toBe(true);
    fireEvent.submit(screen.getByRole('form', {name: 'Registration'}));
    expect(userActions.register).not.toHaveBeenCalled();
});


test('blocks registration when the site key is missing', () => {
    delete process.env.REACT_APP_HCAPTCHA_SITEKEY;
    showForm();
    expect(screen.getByText(/Registration verification is unavailable/)).toBeTruthy();
    expect(screen.getByRole('button', {name: 'Register'}).disabled).toBe(true);
    fireEvent.submit(screen.getByRole('form', {name: 'Registration'}));
    expect(userActions.register).not.toHaveBeenCalled();
});
