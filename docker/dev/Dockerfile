# syntax=docker/dockerfile:1.7

FROM node:24-alpine

ENV PNPM_HOME="/pnpm" \
    PATH="/pnpm:$PATH" \
    CI=true

RUN npm install -g pnpm@11.28.6

WORKDIR /usr/src/app

# Copy manifests first so dependency installation stays cached across code edits.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json .npmrc ./
COPY packages/react-utils/package.json ./packages/react-utils/package.json
COPY packages/frontend-guardrails/package.json ./packages/frontend-guardrails/package.json
COPY packages/mui-kit/package.json ./packages/mui-kit/package.json
COPY packages/redux-kit/package.json ./packages/redux-kit/package.json
COPY packages/document-viewers/package.json ./packages/document-viewers/package.json

RUN --mount=type=cache,target=/pnpm/store \
    pnpm install --frozen-lockfile

COPY . ./
