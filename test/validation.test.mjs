import {test} from 'node:test';import assert from 'node:assert/strict';import {validateInputs} from '../netlify/functions/estimates.mjs';
test('accepts partial inputs but ignores supplied owner',()=>{const x=validateInputs({prevention:'2.50',owner_id:'other'});assert.equal(x.prevention,'2.50');assert.equal(x.owner_id,undefined);});
test('rejects invalid likelihoods and counts',()=>{for(const x of [{escape:'101'},{escape:'1.5'},{'internal-units':'-1'},{'affected-units':'2.5'}])assert.equal(validateInputs(x),null);});
