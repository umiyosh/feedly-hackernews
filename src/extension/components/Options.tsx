import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { defaultOptions } from '../common';
import {
    loadHackerNewsSettings,
    saveHackerNewsSettings,
    type HackerNewsSettings,
} from '../hackerNewsSettings';
import { messageKeys, translate } from '../i18n';

const accent = '#ff6600';
const border = '#e7e5e4';
const muted = '#57534e';

const SettingsCard = styled.section`
    overflow: hidden;
    border: 1px solid ${border};
    border-radius: 16px;
    background: #fff;
`;

const CardHeader = styled.div`
    padding: 24px 24px 20px;
    border-bottom: 1px solid ${border};
`;

const Eyebrow = styled.p`
    margin: 0 0 6px;
    color: ${accent};
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
`;

const Heading = styled.h2`
    margin: 0;
    color: #1c1917;
    font-size: 22px;
    line-height: 1.4;
    text-wrap: balance;
`;

const Description = styled.p`
    max-width: 620px;
    margin: 8px 0 0;
    color: ${muted};
    font-size: 14px;
    line-height: 1.7;
    text-wrap: pretty;
`;

const SettingRow = styled.label`
    display: flex;
    gap: 20px;
    align-items: center;
    justify-content: space-between;
    min-height: 92px;
    padding: 20px 24px;
    cursor: pointer;

    & + & {
        border-top: 1px solid ${border};
    }

    @media (max-width: 560px) {
        align-items: flex-start;
        flex-direction: column;
    }
`;

const SettingCopy = styled.span`
    display: grid;
    gap: 4px;
`;

const SettingName = styled.span`
    color: #1c1917;
    font-size: 16px;
    font-weight: 700;
`;

const SettingHint = styled.span`
    color: ${muted};
    font-size: 13px;
    line-height: 1.6;
    text-wrap: pretty;
`;

const SwitchGroup = styled.span`
    display: flex;
    flex: 0 0 auto;
    gap: 10px;
    align-items: center;
`;

const SwitchLabel = styled.span<{ enabled: boolean }>`
    min-width: 30px;
    color: ${(props) => (props.enabled ? accent : muted)};
    font-size: 12px;
    font-weight: 700;
    text-align: right;
`;

const Switch = styled.input.attrs({ type: 'checkbox', role: 'switch' })`
    position: relative;
    width: 48px;
    height: 28px;
    margin: 0;
    appearance: none;
    border: 1px solid #a8a29e;
    border-radius: 999px;
    background: #d6d3d1;
    cursor: pointer;

    &::after {
        position: absolute;
        top: 3px;
        left: 3px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 2px rgba(28, 25, 23, 0.2);
        content: '';
    }

    &:checked {
        border-color: ${accent};
        background: ${accent};
    }

    &:checked::after {
        left: 23px;
    }

    &:focus-visible {
        outline: 3px solid rgba(255, 102, 0, 0.25);
        outline-offset: 3px;
    }

    &:disabled {
        cursor: wait;
        opacity: 0.65;
    }
`;

const SaveStatus = styled.p`
    min-height: 20px;
    margin: 0;
    padding: 0 24px 20px;
    color: ${muted};
    font-size: 12px;
`;

const Options = () => {
    const [settings, setSettings] = useState<HackerNewsSettings>(defaultOptions.hn);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const load = async (): Promise<void> => {
            setSettings(await loadHackerNewsSettings());
            setLoading(false);
        };
        void load();
    }, []);

    const handleChange = async (key: keyof HackerNewsSettings): Promise<void> => {
        const nextSettings = { ...settings, [key]: !settings[key] };
        setSettings(nextSettings);
        setSaving(true);
        setSaved(false);
        await saveHackerNewsSettings(nextSettings);
        setSaving(false);
        setSaved(true);
    };

    return (
        <SettingsCard aria-labelledby="hacker-news-settings-title" aria-busy={loading}>
            <CardHeader>
                <Eyebrow>{translate(messageKeys.displaySettings)}</Eyebrow>
                <Heading id="hacker-news-settings-title">
                    {translate(messageKeys.hackerNewsTitle)}
                </Heading>
                <Description id="hacker-news-setting-description">
                    {translate(messageKeys.hackerNewsDescription)}
                </Description>
            </CardHeader>
            <SettingRow>
                <SettingCopy>
                    <SettingName>{translate(messageKeys.badgeName)}</SettingName>
                    <SettingHint id="hacker-news-badge-setting-hint">
                        {translate(messageKeys.reloadHint)}
                    </SettingHint>
                </SettingCopy>
                <SwitchGroup>
                    <SwitchLabel enabled={settings.enabled}>
                        {translate(settings.enabled ? messageKeys.onLabel : messageKeys.offLabel)}
                    </SwitchLabel>
                    <Switch
                        aria-describedby="hacker-news-badge-setting-hint"
                        aria-label={translate(messageKeys.toggleAriaLabel)}
                        checked={settings.enabled}
                        disabled={loading || saving}
                        onChange={() => void handleChange('enabled')}
                    />
                </SwitchGroup>
            </SettingRow>
            <SettingRow>
                <SettingCopy>
                    <SettingName>{translate(messageKeys.scoreTonesName)}</SettingName>
                    <SettingHint id="hacker-news-score-tones-setting-hint">
                        {translate(messageKeys.scoreTonesDescription)}{' '}
                        {translate(messageKeys.reloadHint)}
                    </SettingHint>
                </SettingCopy>
                <SwitchGroup>
                    <SwitchLabel enabled={settings.scoreTonesEnabled}>
                        {translate(
                            settings.scoreTonesEnabled ? messageKeys.onLabel : messageKeys.offLabel,
                        )}
                    </SwitchLabel>
                    <Switch
                        aria-describedby="hacker-news-score-tones-setting-hint"
                        aria-label={translate(messageKeys.scoreTonesToggleAriaLabel)}
                        checked={settings.scoreTonesEnabled}
                        disabled={loading || saving}
                        onChange={() => void handleChange('scoreTonesEnabled')}
                    />
                </SwitchGroup>
            </SettingRow>
            <SaveStatus role="status" aria-live="polite">
                {loading ? translate(messageKeys.loadingStatus) : null}
                {saving ? translate(messageKeys.savingStatus) : null}
                {saved && !saving ? translate(messageKeys.savedStatus) : null}
            </SaveStatus>
        </SettingsCard>
    );
};

export default Options;
