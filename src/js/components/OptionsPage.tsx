import styled, { createGlobalStyle } from 'styled-components';
import { messageKeys, translate } from '../i18n';
import Options from './Options';

const GlobalStyle = createGlobalStyle`
    :root {
        color-scheme: light;
        font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: #f5f5f4;
    }

    * {
        box-sizing: border-box;
    }

    body {
        margin: 0;
        color: #1c1917;
        background: #f5f5f4;
    }

    a {
        color: inherit;
    }
`;

const Page = styled.div`
    width: min(100% - 32px, 880px);
    margin: 0 auto;
    padding: 48px 0 32px;

    @media (max-width: 560px) {
        width: min(100% - 24px, 880px);
        padding-top: 28px;
    }
`;

const Header = styled.header`
    margin-bottom: 32px;
`;

const ProductLabel = styled.p`
    margin: 0 0 12px;
    color: #ff6600;
    font-size: 13px;
    font-weight: 700;
`;

const Title = styled.h1`
    max-width: 680px;
    margin: 0;
    color: #1c1917;
    font-size: clamp(32px, 6vw, 52px);
    line-height: 1.08;
    text-wrap: balance;
`;

const Lead = styled.p`
    max-width: 680px;
    margin: 16px 0 0;
    color: #57534e;
    font-size: 16px;
    line-height: 1.8;
    text-wrap: pretty;
`;

const Main = styled.main`
    display: grid;
    gap: 20px;
`;

const AboutCard = styled.section`
    display: grid;
    grid-template-columns: 160px 1fr;
    gap: 24px;
    padding: 24px;
    border: 1px solid #e7e5e4;
    border-radius: 16px;
    background: #fff;

    @media (max-width: 640px) {
        grid-template-columns: 1fr;
        gap: 8px;
    }
`;

const AboutTitle = styled.h2`
    margin: 0;
    font-size: 15px;
    line-height: 1.6;
    text-wrap: balance;
`;

const AboutText = styled.p`
    margin: 0;
    color: #57534e;
    font-size: 14px;
    line-height: 1.8;
    text-wrap: pretty;
`;

const Footer = styled.footer`
    display: flex;
    gap: 16px;
    align-items: center;
    justify-content: space-between;
    margin-top: 24px;
    color: #78716c;
    font-size: 12px;

    a {
        text-decoration-thickness: 1px;
        text-underline-offset: 3px;
    }

    a:focus-visible {
        outline: 3px solid rgba(255, 102, 0, 0.25);
        outline-offset: 3px;
    }
`;

const OptionsPage = () => {
    const version = chrome.runtime.getManifest().version;
    return (
        <>
            <GlobalStyle />
            <Page>
                <Header>
                    <ProductLabel>{translate(messageKeys.productLabel)}</ProductLabel>
                    <Title>{translate(messageKeys.extensionName)}</Title>
                    <Lead>{translate(messageKeys.pageLead)}</Lead>
                </Header>
                <Main>
                    <Options />
                    <AboutCard aria-labelledby="about-title">
                        <AboutTitle id="about-title">
                            {translate(messageKeys.aboutTitle)}
                        </AboutTitle>
                        <AboutText>{translate(messageKeys.aboutText)}</AboutText>
                    </AboutCard>
                </Main>
                <Footer>
                    <span>{translate(messageKeys.versionLabel, [version])}</span>
                    <a
                        href="https://github.com/umiyosh/feedly-hackernews"
                        target="_blank"
                        rel="noreferrer"
                    >
                        {translate(messageKeys.repositoryLinkLabel)}
                    </a>
                </Footer>
            </Page>
        </>
    );
};

export default OptionsPage;
